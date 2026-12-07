import { createFileRoute } from '@tanstack/react-router'
import { ProfileSection } from './-components/profile-section'
import { DevicesSection } from './-components/device-section'
import { DeleteAccountSection } from './-components/delete-account-section'

export const Route = createFileRoute('/_authenticated/dashboard/account/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <main className="flex flex-1 flex-col px-4 md:px-6">
      <div className="flex w-full max-w-4xl flex-col gap-10 py-6">
        <h1 className="font-display text-2xl">Account</h1>
        <ProfileSection />
        <DevicesSection />
        <DeleteAccountSection />
      </div>
    </main>
  )
}
