import { notFound } from 'next/navigation'
import SettingsEditor from '@/admin/SettingsEditor'
import { settingSchemas } from '@/admin/schemas'

export default function SettingsPage({ params }) {
  if (!settingSchemas[params.key]) notFound()
  return <SettingsEditor key={params.key} settingKey={params.key} />
}
