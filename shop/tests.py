from unittest.mock import patch

from django.contrib import messages
from django.test import RequestFactory, TestCase
from django.urls import reverse
from shop.models import Category, Product
from shop.views import mycart


class CartTestCase(TestCase):
    def setUp(self):
        self.category = Category.objects.create(
            name="Electronics",
            slug="electronics"
        )
        self.product1 = Product.objects.create(
            name="iPhone",
            slug="iphone",
            price=999.99,
            category=self.category,
            active=True
        )
        self.product2 = Product.objects.create(
            name="MacBook",
            slug="macbook",
            price=1999.99,
            category=self.category,
            active=True
        )

    def test_add_to_cart_session_saved_correctly(self):
        response = self.client.get(reverse('shop:cart', args=[self.product1.slug]))
        self.assertEqual(response.status_code, 302)
        self.assertIn('data', self.client.session)
        session_data = self.client.session['data']
        self.assertIn(self.product1.slug, session_data['items'])
        self.assertEqual(session_data['count'], 1)
        self.assertEqual(float(session_data['price']), float(self.product1.price))

    def test_duplicate_product_not_added(self):
        self.client.get(reverse('shop:cart', args=[self.product1.slug]))
        response = self.client.get(reverse('shop:cart', args=[self.product1.slug]))
        self.assertRedirects(response, reverse('shop:detail', args=[self.product1.slug]))
        storage = messages.get_messages(response.wsgi_request)
        message_list = [str(m) for m in storage]
        self.assertIn("Already added to cart", message_list)
        session_data = self.client.session['data']
        self.assertEqual(session_data['items'].count(self.product1.slug), 1)
        self.assertEqual(session_data['count'], 1)
        self.assertEqual(float(session_data['price']), float(self.product1.price))

    @patch('shop.views.render')
    def test_mycart_retrieves_products_from_session(self, mock_render):
        self.client.get(reverse('shop:cart', args=[self.product1.slug]))
        self.client.get(reverse('shop:cart', args=[self.product2.slug]))
        request = RequestFactory().get(reverse('shop:mycart'))
        request.session = dict(self.client.session)
        mycart(request)
        call_args = mock_render.call_args
        context = call_args[0][2]
        self.assertIn(self.product1, context['products'])
        self.assertIn(self.product2, context['products'])

    def test_checkout_clears_session(self):
        self.client.get(reverse('shop:cart', args=[self.product1.slug]))
        self.client.get(reverse('shop:cart', args=[self.product2.slug]))
        self.assertIn('data', self.client.session)
        response = self.client.get(reverse('shop:checkout'))
        self.assertRedirects(response, '/', fetch_redirect_response=False)
        self.assertNotIn('data', self.client.session)
