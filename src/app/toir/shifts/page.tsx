import RegistryWidget from '@/widgets/toir/shifts/RegistryWidget'

export default async function ShiftsPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Смены</h1>
      <RegistryWidget />
    </div>
  )
}