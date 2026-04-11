import { NextResponse } from 'next/server'
import { compare } from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json()

    const user = await prisma.user.findUnique({
      where: { username }
    })

    if (!user) {
      return NextResponse.json(
        { message: 'Invalid Username or Password' },
        { status: 401 }
      )
    }

    const passwordValid = await compare(password, user.password)

    if (!passwordValid) {
      return NextResponse.json(
        { message: 'Invalid Username or Password' },
        { status: 401 }
      )
    }

    const session = await getSession()
    const currentCart = session.cart
    session.user = {
      id: user.id,
      username: user.username
    }
    session.cart = currentCart
    await session.save()

    return NextResponse.json({ 
      message: 'Successfully logged in',
      user: { id: user.id, username: user.username }
    })
  } catch (error) {
    return NextResponse.json(
      { message: 'Error during login' },
      { status: 500 }
    )
  }
}
