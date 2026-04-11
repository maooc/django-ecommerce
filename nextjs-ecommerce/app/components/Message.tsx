'use client'

import { useApp } from './Provider'

export default function Message() {
  const { message } = useApp()

  if (!message) return null

  return (
    <div className={`message ${message.type}`}>
      {message.text}
    </div>
  )
}
