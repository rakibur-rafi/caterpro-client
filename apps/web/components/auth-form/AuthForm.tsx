"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { uploadImage, validateProfileImage } from "@/lib/uploads"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"

type AuthFormProps = { mode: "login" | "register" }

function getSafeNextPath() {
  const next = new URLSearchParams(window.location.search).get("next")
  return next?.startsWith("/") && !next.startsWith("//") && !next.startsWith("/login") && !next.startsWith("/register")
    ? next
    : null
}

function getDashboardPath(role?: string) {
  if (role === "manager") return "/dashboard/manager"
  if (role === "admin") return "/dashboard/admin"
  return "/dashboard/customer"
}

function friendlyAuthError(message?: string) {
  if (message?.toLowerCase().includes("already exists")) return "An account with this email already exists. Sign in instead."
  if (message?.toLowerCase().includes("invalid email or password")) return "That email and password combination was not recognized."
  return "We couldn’t complete that request. Check your details and try again."
}

function friendlyUploadError(error: unknown) {
  const message = error instanceof Error ? error.message : ""
  const safeMessages = [
    "Choose an image to upload.",
    "Choose a JPG, PNG, or WebP image.",
    "Choose an image smaller than 5 MB.",
    "This file is not a valid JPG, PNG, or WebP image.",
    "Image uploads are not configured. Try again later.",
    "The image upload was interrupted. Check your connection and try again.",
    "The image could not be uploaded. Try again.",
    "The image service returned an unexpected response. Try again.",
  ]
  return safeMessages.includes(message) ? message : "The photo could not be uploaded. Check your connection and try again."
}

export function AuthForm({ mode }: AuthFormProps) {
  const isRegister = mode === "register"
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [hostedImageUrl, setHostedImageUrl] = useState<string | null>(null)
  const [fieldError, setFieldError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploadingImage, setIsUploadingImage] = useState(false)

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl(null)
      return
    }
    const objectUrl = URL.createObjectURL(imageFile)
    setPreviewUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [imageFile])

  async function uploadSelectedImage(file: File) {
    setIsUploadingImage(true)
    setFieldError("")
    const toastId = toast.loading("Uploading your profile photo…")
    try {
      const imageUrl = await uploadImage(file)
      setHostedImageUrl(imageUrl)
      toast.success("Profile photo uploaded.", { id: toastId })
    } catch (error) {
      const message = friendlyUploadError(error)
      setHostedImageUrl(null)
      setFieldError(message)
      toast.error(message, { id: toastId })
    } finally {
      setIsUploadingImage(false)
    }
  }

  function selectImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const error = validateProfileImage(file)
    if (error) {
      setFieldError(error)
      setImageFile(null)
      setHostedImageUrl(null)
      if (fileInputRef.current) fileInputRef.current.value = ""
      return
    }
    setFieldError("")
    setHostedImageUrl(null)
    setImageFile(file)
    void uploadSelectedImage(file)
  }

  function removeImage() {
    setImageFile(null)
    setHostedImageUrl(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting || isUploadingImage) return
    if (isRegister && imageFile && !hostedImageUrl) {
      setFieldError("Upload the selected profile photo or remove it before creating your account.")
      return
    }
    setFieldError("")
    setIsSubmitting(true)
    const toastId = toast.loading(isRegister ? "Preparing your account…" : "Signing you in…")

    try {
      if (isRegister) toast.loading("Creating your account…", { id: toastId })
      const result = isRegister
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password, ...(hostedImageUrl ? { image: hostedImageUrl } : {}) })
        : await authClient.signIn.email({ email: email.trim(), password, rememberMe: true })

      if (result.error) {
        const message = friendlyAuthError(result.error.message)
        setFieldError(message)
        toast.error(message, { id: toastId })
        return
      }

      toast.success(isRegister ? "Your account is ready." : "You’re signed in.", { id: toastId })
      const role = !isRegister && result.data?.user ? result.data.user.role : undefined
      router.push(isRegister ? "/dashboard/customer" : getSafeNextPath() ?? getDashboardPath(role))
    } catch (error) {
      const message = friendlyAuthError()
      setFieldError(message)
      toast.error(message, { id: toastId })
    } finally {
      setIsSubmitting(false)
    }
  }

  async function signInWithGoogle() {
    if (isSubmitting) return
    setIsSubmitting(true)
    const toastId = toast.loading("Connecting to Google…")
    try {
      const callbackURL = new URL("/auth/continue", window.location.origin)
      const next = isRegister ? null : getSafeNextPath()
      if (next) callbackURL.searchParams.set("next", next)
      const result = await authClient.signIn.social({ provider: "google", callbackURL: callbackURL.toString() })
      if (result.error) {
        const message = "Google sign-in could not be started. Try again."
        setFieldError(message)
        toast.error(message, { id: toastId })
        setIsSubmitting(false)
      }
    } catch {
      const message = "Google sign-in could not be started. Try again."
      setFieldError(message)
      toast.error(message, { id: toastId })
      setIsSubmitting(false)
    }
  }

  return <section className="mx-auto grid w-full max-w-[1050px] overflow-hidden rounded-2xl border border-[#D9E0D8] bg-white shadow-[0_18px_54px_rgba(6,27,49,0.12)] lg:grid-cols-[0.9fr_1.1fr]">
    <aside className="relative flex min-h-[180px] items-end overflow-hidden bg-[#061B31] p-6 text-white sm:min-h-[230px] sm:p-8 lg:min-h-[650px] lg:p-10">
      <div aria-hidden="true" className="absolute inset-0 bg-cover bg-center opacity-60" style={{ backgroundImage: "linear-gradient(0deg, rgba(6,27,49,.96), rgba(6,27,49,.08) 78%), url('https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=85')" }} />
      <div className="relative max-w-sm"><span className="mb-4 block h-1 w-10 rounded-full bg-[#7BC69C]" /><h2 className="text-2xl font-semibold leading-tight tracking-[-0.025em] sm:text-3xl">Bring people together around good food.</h2><p className="mt-3 max-w-[34ch] text-sm leading-6 text-[#DCE6EC]">Find thoughtful catering for the moments you want to remember.</p></div>
    </aside>

    <div className="px-5 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
      <div className="mx-auto max-w-[390px]">
        <Link className="text-xs font-semibold text-[#247A54] hover:text-[#10233A]" href="/">← Back to CaterPro</Link>
        <h1 className="mt-5 text-3xl font-semibold tracking-[-0.035em] text-[#10233A]">{isRegister ? "Create your account" : "Welcome back"}</h1>
        <p className="mt-2 text-sm leading-6 text-[#6B7A89]">{isRegister ? "Save your favorites and keep your event plans together." : "Sign in to pick up where your event plans left off."}</p>

        <Button className="mt-6 h-11 w-full justify-center gap-2 rounded-lg border border-[#D9E0D8] bg-white text-sm font-medium text-[#10233A] hover:bg-[#F0F3EE]" disabled={isSubmitting} onClick={signInWithGoogle} type="button" variant="outline">
          <svg aria-hidden="true" className="size-[18px]" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.3 5.67c4.26-3.93 6.72-9.72 6.72-17.32Z" /><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.86.92 7.5 2.56 10.78l7.97-6.19Z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.79l-7.3-5.67c-2.02 1.36-4.61 2.16-8.61 2.16-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48Z" /></svg>
          Continue with Google
        </Button>

        <div className="my-5 flex items-center gap-3 text-xs text-[#87939D]"><span className="h-px flex-1 bg-[#D9E0D8]" /><span>or use email</span><span className="h-px flex-1 bg-[#D9E0D8]" /></div>

        <form className="space-y-4" onSubmit={submit}>
          {isRegister && <div className="space-y-1.5"><Label htmlFor="name">Full name</Label><Input autoComplete="name" id="name" maxLength={100} onChange={(event) => setName(event.target.value)} required value={name} /></div>}
          <div className="space-y-1.5"><Label htmlFor="email">Email address</Label><Input autoComplete="email" id="email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} /></div>
          <div className="space-y-1.5"><Label htmlFor="password">Password</Label><Input autoComplete={isRegister ? "new-password" : "current-password"} id="password" minLength={6} onChange={(event) => setPassword(event.target.value)} required type="password" value={password} /></div>

          {isRegister && <div className="space-y-1.5">
            <Label htmlFor="profile-image">Profile photo <span className="font-normal text-[#6B7A89]">(optional)</span></Label>
            <div className="flex min-h-[76px] items-center gap-3 rounded-xl border border-dashed border-[#B9C8BD] bg-[#F8F9F5] p-3">
              {hostedImageUrl || previewUrl ? <Image alt={hostedImageUrl ? "Uploaded profile photo preview" : "Selected profile photo preview"} className="size-12 rounded-full object-cover" height={48} src={hostedImageUrl ?? previewUrl!} unoptimized width={48} /> : <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#DFF3E5] text-sm font-semibold text-[#247A54]">CP</span>}
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-[#10233A]">{hostedImageUrl ? "Photo uploaded and ready" : isUploadingImage ? "Uploading photo…" : imageFile?.name ?? "Add a profile photo"}</p><p className="mt-0.5 text-xs text-[#6B7A89]">JPG, PNG, or WebP, up to 5 MB</p></div>
              <input accept="image/jpeg,image/png,image/webp" className="sr-only" id="profile-image" onChange={selectImage} ref={fileInputRef} type="file" />
              {imageFile && !hostedImageUrl && !isUploadingImage && <Button className="min-h-9 rounded-md px-3 text-xs" disabled={isSubmitting} onClick={() => void uploadSelectedImage(imageFile)} type="button" variant="outline">Retry</Button>}
              <Button className="min-h-9 rounded-md px-3 text-xs" disabled={isSubmitting || isUploadingImage} onClick={() => fileInputRef.current?.click()} type="button" variant="outline">{imageFile ? "Replace" : "Choose image"}</Button>
              {imageFile && <Button aria-label="Remove selected image" className="min-h-9 px-2 text-xs text-[#6B7A89]" disabled={isSubmitting || isUploadingImage} onClick={removeImage} type="button" variant="ghost">Remove</Button>}
            </div>
          </div>}

          {fieldError && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm leading-5 text-red-800" role="alert">{fieldError}</p>}
          <Button className="h-11 w-full rounded-lg bg-[#2B8A61] text-sm font-semibold text-white hover:bg-[#247A54]" disabled={isSubmitting || isUploadingImage || (isRegister && Boolean(imageFile) && !hostedImageUrl)} type="submit">{isUploadingImage ? "Uploading photo…" : isSubmitting ? isRegister ? "Creating account…" : "Signing in…" : isRegister ? "Create account" : "Sign in"}</Button>
        </form>

        <p className="mt-5 text-center text-sm text-[#6B7A89]">{isRegister ? "Already have an account?" : "New to CaterPro?"} <Link className="font-semibold text-[#247A54] hover:text-[#10233A]" href={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></p>
        <p className="mt-6 text-center text-[11px] leading-5 text-[#87939D]">By continuing, you agree to use CaterPro for your own account and event bookings.</p>
      </div>
    </div>
  </section>
}
