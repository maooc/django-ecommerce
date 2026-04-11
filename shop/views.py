from django.contrib import messages
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.db.models import Q
from django.shortcuts import render, redirect

# Create your views here.
from rest_framework.decorators import api_view
from rest_framework.response import Response

from shop.forms import ReviewForm, SignupForm, SigninForm
from shop.models import Product, Category
from shop.serializer import ProductSerializer


def home(request):
    # if request.META['HTTP_HOST'] != "ecommerce.hem.xyz.np":
    #     return redirect("http://ecommerce.hem.xyz.np")
    products = Product.objects.filter(active=True)
    categories = Category.objects.filter(active=True)
    context = {"products": products, "categories": categories}
    return render(request, "shop/home.html", context)


def search(request):
    q = request.GET["q"]
    products = Product.objects.filter(active=True, name__icontains=q)
    categories = Category.objects.filter(active=True)
    context = {"products": products,
               "categories": categories,
               "title": q + " - search"}
    return render(request, "shop/list.html", context)


def categories(request, slug):
    cat = Category.objects.get(slug=slug)
    products = Product.objects.filter(active=True, category=cat)
    categories = Category.objects.filter(active=True)
    context = {"products":products, "categories":categories, "title":cat.name + " - Categories"}
    return render(request, "shop/list.html", context)


def detail(request, slug):
    product = Product.objects.get(active=True, slug=slug)
    if request.method == "POST":
        form = ReviewForm(request.POST)
        if form.is_valid():
            review = form.save(commit=False)
            review.product = product
            review.user = request.user
            review.save()
            messages.success(request, "Review saved")
        else:
            messages.error(request, "Invalid form")
    else:
        form = ReviewForm()


    categories = Category.objects.filter(active=True)
    context = {"product" : product,
               "categories":categories,
               "form": form}
    return render(request, "shop/detail.html", context)


def signup(request):
    if request.method == "POST":
        form = SignupForm(request.POST)
        if form.is_valid():
            user = form.save(commit=False)
            user.save()
            messages.success(request, "User saved")
            return redirect("shop:signin")
        else:
            messages.error(request, "Error in form")
    else:
        form = SignupForm()
    context = {"form": form}
    return render(request, "shop/signup.html", context)


def signin(request):
    if request.method=="POST":
        form = SigninForm(request.POST)
        # username = req.POST["username"]
        # password = req.POST["password"]
        username = form["username"].value()
        password = form["password"].value()
        user = authenticate(request, username=username,  password=password)
        if user is not None:
            login(request, user)
            messages.success(request, "Successfully logged in")
            return redirect("shop:home")
        else:
            messages.error(request, "Invalid Username or Password")
    else:
        form = SigninForm()
    context = {"form": form}
    return render(request, "shop/signin.html", context)


def signout(request):
    logout(request)
    return redirect("shop:signin")


def cart(request, slug):
    product = Product.objects.get(slug=slug)
    inital = {"items":{},"price":0.0,"count":0}
    session = request.session.get("data", inital)
    if slug in session["items"]:
        session["items"][slug] += 1
    else:
        session["items"][slug] = 1
    session["count"] += 1
    session["price"] += float(product.price)
    request.session["data"] = session
    messages.success(request, "Added successfully")
    return redirect("shop:detail", slug)


def mycart(request):
    sess = request.session.get("data", {"items": {}, "price": 0.0, "count": 0})
    
    if "add" in request.GET:
        slug = request.GET["add"]
        if slug in sess["items"]:
            product = Product.objects.get(slug=slug)
            sess["items"][slug] += 1
            sess["count"] += 1
            sess["price"] += float(product.price)
            request.session["data"] = sess
        return redirect("shop:mycart")
    
    if "remove" in request.GET:
        slug = request.GET["remove"]
        if slug in sess["items"]:
            product = Product.objects.get(slug=slug)
            sess["items"][slug] -= 1
            sess["count"] -= 1
            sess["price"] -= float(product.price)
            if sess["items"][slug] <= 0:
                del sess["items"][slug]
            request.session["data"] = sess
        return redirect("shop:mycart")
    
    products = Product.objects.filter(active=True, slug__in=sess["items"].keys())
    product_quantities = []
    total_price = 0.0
    for product in products:
        qty = sess["items"].get(product.slug, 0)
        subtotal = float(product.price) * qty
        product_quantities.append({
            "product": product,
            "quantity": qty,
            "subtotal": subtotal
        })
        total_price += subtotal
    
    categories = Category.objects.filter(active=True)
    context = {"product_quantities": product_quantities,
               "categories": categories,
               "title": "My Cart",
               "is_cart": True,
               "total_price": total_price}
    return render(request, "shop/list.html", context)


def checkout(request):
    request.session.pop('data', None)
    return redirect("/")

@api_view(['GET'])
def api_products(request):
    query = request.GET.get("q", "")
    products = Product.objects.filter(Q(name__contains=query) | Q(description__contains=query))
    serializer = ProductSerializer(products, many=True)
    return Response(serializer.data)
