"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"

function Toaster(props: ToasterProps) {
  return <Sonner position="top-right" richColors closeButton theme="system" {...props} />
}

export { Toaster }
