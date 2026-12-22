<script setup lang="ts">
import type { CargoType, FuelType, VehicleAge } from '~/utils/import-duty'
import { calculatorFuel, fuelLabel, type Vehicle } from '~/utils/vehicle-crsp'
import { calculateCargoDuty, calculateCrsp, calculateVehicleDuty, fallbackExchangeRates, parseMoney } from '~/utils/import-duty'

type Tab = 'vehicle' | 'cargo' | 'crsp'

const activeTab = ref<Tab>('vehicle')
const crsp = ref('')
const engineCc = ref('')
const fuel = ref<FuelType | ''>('')
const age = ref<VehicleAge | ''>('')
const currency = ref('USD')
const cif = ref('')
const exchangeRate = ref('130')
const cargoType = ref<CargoType>('raw')
const customsValue = ref('')
const crspEngineCc = ref('')
const crspFuel = ref<FuelType | ''>('')
const crspAge = ref<VehicleAge | ''>('')
const vehicleResult = ref<ReturnType<typeof calculateVehicleDuty> | null>(null)
const cargoResult = ref<ReturnType<typeof calculateCargoDuty> | null>(null)
const crspResult = ref<ReturnType<typeof calculateCrsp> | null>(null)
const feedback = ref('')
const rateStatus = ref('')
const loadingRate = ref(false)

const tabs: Array<{ value: Tab; label: string; icon: string }> = [
  { value: 'vehicle', label: 'Vehicle Import', icon: 'lucide:car' },
  { value: 'cargo', label: 'General Cargo', icon: 'lucide:package' },
  { value: 'crsp', label: 'Reverse CRSP', icon: 'lucide:search' }
]

const fuelOptions = [
  { value: '', label: 'Select fuel' },
  { value: 'petrol', label: 'Petrol' },
  { value: 'diesel', label: 'Diesel' },
  { value: 'hybrid-petrol', label: 'Petrol Hybrid / Plug-in' },
  { value: 'hybrid-diesel', label: 'Diesel Hybrid / Plug-in' },
  { value: 'electric', label: 'Electric' }
]

const ageOptions = [
  { value: '', label: 'Select age' },
  { value: 'new', label: 'Brand New (2026)' },
  { value: '1', label: 'Less than 1 year (2025)' },
  { value: '2', label: '1-2 years (20%) — 2025' },
  { value: '3', label: '2-3 years (30%) — 2024' },
  { value: '4', label: '3-4 years (40%) — 2023' },
  { value: '5', label: '4-5 years (50%) — 2022' },
  { value: '6', label: '5-6 years (55%) — 2021' },
  { value: '7', label: '6-7 years (60%) — 2020' },
  { value: '8', label: '7-8 years (65%) — 2019' }
]

const currencies = [
  ['USD', 'USD - US Dollar'],
  ['EUR', 'EUR - Euro'],
  ['GBP', 'GBP - British Pound'],
  ['JPY', 'JPY - Japanese Yen'],
  ['CNY', 'CNY - Chinese Yuan'],
  ['AED', 'AED - UAE Dirham'],
  ['INR', 'INR - Indian Rupee'],
  ['ZAR', 'ZAR - South African Rand'],
  ['TZS', 'TZS - Tanzanian Shilling'],
  ['UGX', 'UGX - Ugandan Shilling']
]

const cargoTypes: Array<{ value: CargoType; label: string }> = [
  { value: 'raw', label: 'Raw Materials (10%)' },
  { value: 'capital', label: 'Capital Goods (10%)' },
  { value: 'finished', label: 'Finished Goods (25%)' },
  { value: 'specialized', label: 'Specialized Items (35%)' },
  { value: 'selected', label: 'Selected Goods (45%)' },
  { value: 'vat_only', label: 'VAT-only goods (0% import duty)' }
]

function setTab(tab: Tab) {
  activeTab.value = tab
  feedback.value = ''
}

function formatKes(value: number) {
  return `KES ${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(value) ? value : 0)}`
}

function formatPercent(value: number) {
  return `${Number((value * 100).toFixed(2))}%`
}

function formatMoneyInput(value: string) {
  const [whole, decimal] = value.replace(/[^0-9.]/g, '').split('.')
  const formattedWhole = (whole || '').replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return decimal === undefined ? formattedWhole : `${formattedWhole}.${decimal}`
}

const search = useTemplateRef<{ open(): void }>('search')
const chosen = ref('')

/** Fills what the record knows. Age stays the visitor's choice, and nothing is calculated until they ask. */
function useVehicle(vehicle: Vehicle) {
  const picked = calculatorFuel(vehicle)
  crsp.value = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(vehicle.crspKes)
  engineCc.value = String(vehicle.engineCc || 0)
  fuel.value = picked
  vehicleResult.value = null
  chosen.value = `${vehicle.make} ${vehicle.model}${vehicle.chassisCode ? ` (${vehicle.chassisCode})` : ''} selected. ${picked ? `Fuel/powertrain set to ${fuelLabel(vehicle)}; change it if needed` : 'Confirm petrol or diesel hybrid fuel in the Fuel Type dropdown'}, confirm age, then calculate.`
}

function calculateVehicle() {
  feedback.value = ''
  const parsedCrsp = parseMoney(crsp.value)
  const parsedCc = Number.parseFloat(String(engineCc.value)) || 0
  if (!parsedCrsp || (fuel.value !== 'electric' && !parsedCc) || !fuel.value || !age.value) {
    feedback.value = 'Please fill all required fields'
    vehicleResult.value = null
    return
  }
  vehicleResult.value = calculateVehicleDuty({ crsp: parsedCrsp, engineCc: parsedCc, fuel: fuel.value, age: age.value })
}

function calculateCargo() {
  feedback.value = ''
  const parsedCif = parseMoney(cif.value)
  const parsedRate = Number.parseFloat(exchangeRate.value) || fallbackExchangeRates[currency.value] || 130
  if (!parsedCif) {
    feedback.value = 'Please enter CIF value'
    cargoResult.value = null
    return
  }
  cargoResult.value = calculateCargoDuty({ cif: parsedCif, exchangeRate: parsedRate, cargoType: cargoType.value })
}

function calculateCrspValue() {
  feedback.value = ''
  const parsedCustomsValue = parseMoney(customsValue.value)
  const parsedCc = Number.parseFloat(String(crspEngineCc.value)) || 0
  if (!parsedCustomsValue || (crspFuel.value !== 'electric' && !parsedCc) || !crspFuel.value || !crspAge.value) {
    feedback.value = 'Please fill all required fields'
    crspResult.value = null
    return
  }
  crspResult.value = calculateCrsp({ customsValue: parsedCustomsValue, engineCc: parsedCc, fuel: crspFuel.value, age: crspAge.value })
}

async function fetchExchangeRate() {
  loadingRate.value = true
  rateStatus.value = ''
  try {
    const primary = await $fetch<{ rates?: Record<string, number> }>(`https://open.er-api.com/v6/latest/${currency.value}`)
    const rate = primary.rates?.KES
    if (rate) {
      exchangeRate.value = rate.toFixed(4)
      rateStatus.value = `1 ${currency.value} = ${rate.toFixed(2)} KES`
      return
    }
    throw new Error('KES rate not found')
  } catch {
    try {
      const fallback = await $fetch<{ rates?: Record<string, number> }>(`https://api.exchangerate-api.com/v4/latest/${currency.value}`)
      const rate = fallback.rates?.KES
      if (rate) {
        exchangeRate.value = rate.toFixed(4)
        rateStatus.value = `1 ${currency.value} = ${rate.toFixed(2)} KES`
        return
      }
    } catch {
      // Use the legacy static fallback below.
    }
    const rate = fallbackExchangeRates[currency.value] || 130
    exchangeRate.value = rate.toFixed(4)
    rateStatus.value = `1 ${currency.value} = ${rate.toFixed(2)} KES (estimated)`
  } finally {
    loadingRate.value = false
  }
}

watch(currency, () => {
  fetchExchangeRate().catch(() => { })
})

onMounted(() => {
  fetchExchangeRate().catch(() => { })
})
</script>

<template>
  <section class="duty-calculator bg-white shadow-[0.5rem_0.5rem_0_rgb(10_16_48/0.14)]">
    <div class="grid grid-cols-3 bg-[var(--color-ink)]" role="tablist" aria-label="Import duty calculator sections">
      <button v-for="tab in tabs" :key="tab.value" type="button" role="tab" :aria-selected="activeTab === tab.value" class="inline-flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 px-1 py-2 text-[.7rem] font-extrabold transition sm:flex-row sm:gap-2 sm:px-4 sm:py-3 sm:text-sm" :class="activeTab === tab.value ? 'bg-[#ffc21a] text-[var(--color-ink)]' : 'text-white hover:bg-white/10 hover:text-white'" @click="setTab(tab.value)">
        <Icon class="h-[1.1em] w-[1.1em] shrink-0" :name="tab.icon" aria-hidden="true" /> <span class="truncate">{{ tab.label }}</span>
      </button>
    </div>

    <div class="p-4 sm:p-6 lg:p-8">
      <div v-show="activeTab === 'vehicle'" class="grid gap-4">
        <div class="grid gap-4 md:grid-cols-2">
          <label class="grid gap-2 font-extrabold text-[var(--color-text-primary)]"><span>CRSP Value (KES)</span><input v-model="crsp" class="min-h-13 w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-3 text-[var(--color-text-primary)]" inputmode="decimal" placeholder="e.g. 3,200,000" @input="crsp = formatMoneyInput(crsp)" /></label>
          <label class="grid gap-2 font-extrabold text-[var(--color-text-primary)]"><span>Engine CC</span><input v-model="engineCc" class="min-h-13 w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-3 text-[var(--color-text-primary)]" type="number" min="0" placeholder="e.g. 1490; electric: 0" /></label>
        </div>
        <div class="grid gap-4 md:grid-cols-2">
          <label class="grid gap-2 font-extrabold text-[var(--color-text-primary)]"><span>Fuel Type</span><select v-model="fuel" class="min-h-13 w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-3 text-[var(--color-text-primary)]"><option v-for="option in fuelOptions" :key="option.value" :value="option.value">{{ option.label }}</option></select></label>
          <label class="grid gap-2 font-extrabold text-[var(--color-text-primary)]"><span>Vehicle Age</span><select v-model="age" class="min-h-13 w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-3 text-[var(--color-text-primary)]"><option v-for="option in ageOptions" :key="option.value" :value="option.value">{{ option.label }}</option></select></label>
        </div>
        <button class="min-h-12 rounded-lg border-2 border-[var(--color-brand-navy)] px-5 py-3 font-extrabold text-[var(--color-brand-navy)]" type="button" aria-haspopup="dialog" @click="search?.open()">Search Vehicle CRSP</button>
        <p v-if="chosen" role="status" class="content-text text-sm">{{ chosen }}</p>
        <VehicleCrspSearch ref="search" @select="useVehicle" />
        <button class="inline-flex min-h-14 items-center justify-center gap-2 rounded-lg bg-[var(--color-brand-red)] px-5 py-3 font-black text-white transition hover:bg-[var(--color-brand-red-dark)]" type="button" @click="calculateVehicle"><Icon class="h-[1.1em] w-[1.1em] shrink-0" name="lucide:calculator" aria-hidden="true" /> Calculate Duty</button>

        <div v-if="vehicleResult" class="mt-3 grid bg-[var(--color-ink)] p-5 text-white lg:p-7" aria-live="polite">
          <h3 class="mb-3 text-xl font-black text-white">Tax Breakdown</h3>
          <p v-for="row in [['Customs Value', vehicleResult.customsValue], ['Import Duty (35%)', vehicleResult.importDuty], [`Excise Duty (${formatPercent(vehicleResult.exciseRate)})`, vehicleResult.exciseDuty], ['VAT (16%)', vehicleResult.vat], ['RDL (2%)', vehicleResult.rdl], ['IDF (2.5%)', vehicleResult.idf]]" :key="String(row[0])" class="m-0 grid gap-1 border-b border-white/10 py-3 sm:grid-cols-[1fr_auto] sm:gap-4"><span>{{ row[0] }}</span><strong class="break-words sm:text-right">{{ formatKes(Number(row[1])) }}</strong></p>
          <div class="total mt-4 grid justify-items-center rounded-md bg-[#ffc21a] p-4 text-center font-bold text-[var(--color-ink)]"><span>Total Import Taxes</span><strong class="font-[family-name:var(--font-paint)] text-4xl font-black">{{ formatKes(vehicleResult.total) }}</strong></div>
        </div>
      </div>

      <div v-show="activeTab === 'cargo'" class="grid gap-4">
        <div class="grid gap-4 md:grid-cols-2">
          <label class="grid gap-2 font-extrabold text-[var(--color-text-primary)]"><span>Currency</span><select v-model="currency" class="min-h-13 w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-3 text-[var(--color-text-primary)]"><option v-for="[value, label] in currencies" :key="value" :value="value">{{ label }}</option></select></label>
          <label class="grid gap-2 font-extrabold text-[var(--color-text-primary)]"><span>CIF Value</span><input v-model="cif" class="min-h-13 w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-3 text-[var(--color-text-primary)]" inputmode="decimal" placeholder="e.g. 15,000" @input="cif = formatMoneyInput(cif)" /></label>
        </div>
        <label class="grid gap-2 font-extrabold text-[var(--color-text-primary)]">
          <span>Exchange Rate</span>
          <input v-model="exchangeRate" class="min-h-13 w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-3 text-[var(--color-text-primary)]" type="number" min="0" step="0.0001" />
          <small v-if="loadingRate" class="font-bold text-[var(--color-text-muted)]">Fetching rate...</small>
          <small v-else-if="rateStatus" class="font-bold text-[var(--color-text-muted)]">{{ rateStatus }} <button type="button" class="font-black text-[var(--color-brand-red-dark)]" @click="fetchExchangeRate">Refresh</button></small>
        </label>
        <label class="grid gap-2 font-extrabold text-[var(--color-text-primary)]"><span>Category (EAC CET)</span><select v-model="cargoType" class="min-h-13 w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-3 text-[var(--color-text-primary)]"><option v-for="option in cargoTypes" :key="option.value" :value="option.value">{{ option.label }}</option></select></label>
        <button class="inline-flex min-h-14 items-center justify-center gap-2 rounded-lg bg-[var(--color-brand-red)] px-5 py-3 font-black text-white transition hover:bg-[var(--color-brand-red-dark)]" type="button" @click="calculateCargo"><Icon class="h-[1.1em] w-[1.1em] shrink-0" name="lucide:calculator" aria-hidden="true" /> Calculate Duty</button>

        <div v-if="cargoResult" class="mt-3 grid bg-[var(--color-ink)] p-5 text-white lg:p-7" aria-live="polite">
          <h3 class="mb-3 text-xl font-black text-white">Tax Breakdown</h3>
          <p v-for="row in [['CIF Value (KES)', cargoResult.cifKes], [`Import Duty (${formatPercent(cargoResult.dutyRate)})`, cargoResult.importDuty], ['VAT (16%)', cargoResult.vat], ['RDL (2%)', cargoResult.rdl], ['IDF (2.5%)', cargoResult.idf]]" :key="String(row[0])" class="m-0 grid gap-1 border-b border-white/10 py-3 sm:grid-cols-[1fr_auto] sm:gap-4"><span>{{ row[0] }}</span><strong class="break-words sm:text-right">{{ formatKes(Number(row[1])) }}</strong></p>
          <div class="total mt-4 grid justify-items-center rounded-md bg-[#ffc21a] p-4 text-center font-bold text-[var(--color-ink)]"><span>Total Import Taxes</span><strong class="font-[family-name:var(--font-paint)] text-4xl font-black">{{ formatKes(cargoResult.total) }}</strong></div>
        </div>
      </div>

      <div v-show="activeTab === 'crsp'" class="grid gap-4">
        <p class="text-[var(--color-text-muted)]">Have a customs value? Work backwards to find the original CRSP. Then use that CRSP in the Vehicle Import tab to calculate taxes for similar vehicles of different ages.</p>
        <div class="grid gap-4 md:grid-cols-2">
          <label class="grid gap-2 font-extrabold text-[var(--color-text-primary)]"><span>Customs Value (KES)</span><input v-model="customsValue" class="min-h-13 w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-3 text-[var(--color-text-primary)]" inputmode="decimal" placeholder="e.g. 868,966" @input="customsValue = formatMoneyInput(customsValue)" /></label>
          <label class="grid gap-2 font-extrabold text-[var(--color-text-primary)]"><span>Engine CC</span><input v-model="crspEngineCc" class="min-h-13 w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-3 text-[var(--color-text-primary)]" type="number" min="0" placeholder="e.g. 1490; electric: 0" /></label>
        </div>
        <div class="grid gap-4 md:grid-cols-2">
          <label class="grid gap-2 font-extrabold text-[var(--color-text-primary)]"><span>Fuel Type</span><select v-model="crspFuel" class="min-h-13 w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-3 text-[var(--color-text-primary)]"><option v-for="option in fuelOptions" :key="option.value" :value="option.value">{{ option.label }}</option></select></label>
          <label class="grid gap-2 font-extrabold text-[var(--color-text-primary)]"><span>Vehicle Age</span><select v-model="crspAge" class="min-h-13 w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-3 text-[var(--color-text-primary)]"><option v-for="option in ageOptions" :key="option.value" :value="option.value">{{ option.label }}</option></select></label>
        </div>
        <button class="inline-flex min-h-14 items-center justify-center gap-2 rounded-lg bg-[var(--color-brand-red)] px-5 py-3 font-black text-white transition hover:bg-[var(--color-brand-red-dark)]" type="button" @click="calculateCrspValue"><Icon class="h-[1.1em] w-[1.1em] shrink-0" name="lucide:search" aria-hidden="true" /> Find CRSP</button>

        <div v-if="crspResult" class="mt-3 grid bg-[var(--color-ink)] p-5 text-white lg:p-7" aria-live="polite">
          <h3 class="mb-3 text-xl font-black text-white">CRSP Found</h3>
          <p class="m-0 grid gap-1 border-b border-white/10 py-3 sm:grid-cols-[1fr_auto] sm:gap-4"><span>Your Customs Value</span><strong class="break-words sm:text-right">{{ formatKes(parseMoney(customsValue)) }}</strong></p>
          <p class="m-0 grid gap-1 border-b border-white/10 py-3 sm:grid-cols-[1fr_auto] sm:gap-4"><span>Depreciation Used</span><strong class="sm:text-right">{{ formatPercent(crspResult.depreciation) }}</strong></p>
          <p class="m-0 grid gap-1 border-b border-white/10 py-3 sm:grid-cols-[1fr_auto] sm:gap-4"><span>Divisor Used</span><strong class="sm:text-right">{{ crspResult.divisor }}</strong></p>
          <p class="m-0 grid gap-1 border-b border-white/10 py-3 sm:grid-cols-[1fr_auto] sm:gap-4"><span>Verification (CV back)</span><strong class="break-words sm:text-right">{{ formatKes(crspResult.verificationCustomsValue) }}</strong></p>
          <div class="total mt-4 grid justify-items-center rounded-md bg-[#ffc21a] p-4 text-center font-bold text-[var(--color-ink)]"><span>Original CRSP</span><strong class="font-[family-name:var(--font-paint)] text-4xl font-black">{{ formatKes(crspResult.crsp) }}</strong></div>
          <p class="text-white/80">Use this CRSP value in the Vehicle Import tab to calculate taxes for similar vehicles of different ages.</p>
        </div>
      </div>
    </div>

    <p v-if="feedback" class="px-4 pb-5 text-sm font-semibold text-red-700 sm:px-8" role="alert">{{ feedback }}</p>
  </section>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .total {
    animation: settle 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
}
@keyframes settle {
  from {
    opacity: 0;
    transform: translateY(-0.75rem);
  }
}
</style>
