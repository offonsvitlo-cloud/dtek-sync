'use client'

interface SwitchProps { checked: boolean; onCheckedChange: (checked: boolean) => void; label: string }
export function Switch({ checked, onCheckedChange, label }: SwitchProps) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onCheckedChange(!checked)} className={`relative h-7 w-12 rounded-full transition-colors ${checked ? 'bg-on' : 'bg-muted-foreground/40'}`}><span className={`absolute top-1 size-5 rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} /></button>
}
