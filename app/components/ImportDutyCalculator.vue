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

/** The rows of each result, ready to print. */
const vehicleRows = computed(() => {
  const it = vehicleResult.value
  return it ? rows(['Customs Value', it.customsValue], ['Import Duty (35%)', it.importDuty], [`Excise Duty (${formatPercent(it.exciseRate)})`, it.exciseDuty], ['VAT (16%)', it.vat], ['RDL (2%)', it.rdl], ['IDF (2.5%)', it.idf]) : []
})
const cargoRows = computed(() => {
  const it = cargoResult.value
  return it ? rows(['CIF Value (KES)', it.cifKes], [`Import Duty (${formatPercent(it.dutyRate)})`, it.importDuty], ['VAT (16%)', it.vat], ['RDL (2%)', it.rdl], ['IDF (2.5%)', it.idf]) : []
})
const crspRows = computed((): Array<[string, string]> => {
  const it = crspResult.value
  return it ? [['Your Customs Value', formatKes(parseMoney(customsValue.value))], ['Depreciation Used', formatPercent(it.depreciation)], ['Divisor Used', String(it.divisor)], ['Verification (CV back)', formatKes(it.verificationCustomsValue)]] : []
})
function rows(...list: Array<[string, number]>) {
  return list.map(([label, value]): [string, string] => [label, formatKes(value)])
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
  <section class="duty-calculator">
    <div class="tabs" role="tablist" aria-label="Import duty calculator sections">
      <button v-for="tab in tabs" :key="tab.value" type="button" role="tab" :aria-selected="activeTab === tab.value" @click="setTab(tab.value)">
        <Icon :name="tab.icon" aria-hidden="true" /> <span>{{ tab.label }}</span>
      </button>
    </div>

    <div v-show="activeTab === 'vehicle'" class="fields">
      <div class="pair">
        <label class="field"><span>CRSP Value (KES)</span><input v-model="crsp" inputmode="decimal" placeholder="e.g. 3,200,000" @input="crsp = formatMoneyInput(crsp)" /></label>
        <label class="field"><span>Engine CC</span><input v-model="engineCc" type="number" min="0" placeholder="e.g. 1490; electric: 0" /></label>
      </div>
      <div class="pair">
        <label class="field"><span>Fuel Type</span><select v-model="fuel"><option v-for="option in fuelOptions" :key="option.value" :value="option.value">{{ option.label }}</option></select></label>
        <label class="field"><span>Vehicle Age</span><select v-model="age"><option v-for="option in ageOptions" :key="option.value" :value="option.value">{{ option.label }}</option></select></label>
      </div>
      <button class="inked plain" type="button" aria-haspopup="dialog" @click="search?.open()">Search Vehicle CRSP</button>
      <p v-if="chosen" role="status" class="content-text">{{ chosen }}</p>
      <VehicleCrspSearch ref="search" @select="useVehicle" />
      <button class="inked" type="button" @click="calculateVehicle"><Icon name="lucide:calculator" aria-hidden="true" /> Calculate Duty</button>
      <TaxBreakdown v-if="vehicleResult" title="Tax Breakdown" :rows="vehicleRows" :answer="['Total Import Taxes', formatKes(vehicleResult.total)]" />
    </div>

    <div v-show="activeTab === 'cargo'" class="fields">
      <div class="pair">
        <label class="field"><span>Currency</span><select v-model="currency"><option v-for="[value, label] in currencies" :key="value" :value="value">{{ label }}</option></select></label>
        <label class="field"><span>CIF Value</span><input v-model="cif" inputmode="decimal" placeholder="e.g. 15,000" @input="cif = formatMoneyInput(cif)" /></label>
      </div>
      <div class="field">
        <label for="exchange-rate">Exchange Rate</label>
        <input id="exchange-rate" v-model="exchangeRate" type="number" min="0" step="0.0001" />
        <small v-if="loadingRate">Fetching rate...</small>
        <small v-else-if="rateStatus">{{ rateStatus }} <button type="button" class="again" @click="fetchExchangeRate">Refresh</button></small>
      </div>
      <label class="field"><span>Category (EAC CET)</span><select v-model="cargoType"><option v-for="option in cargoTypes" :key="option.value" :value="option.value">{{ option.label }}</option></select></label>
      <button class="inked" type="button" @click="calculateCargo"><Icon name="lucide:calculator" aria-hidden="true" /> Calculate Duty</button>
      <TaxBreakdown v-if="cargoResult" title="Tax Breakdown" :rows="cargoRows" :answer="['Total Import Taxes', formatKes(cargoResult.total)]" />
    </div>

    <div v-show="activeTab === 'crsp'" class="fields">
      <p class="content-text">Have a customs value? Work backwards to find the original CRSP. Then use that CRSP in the Vehicle Import tab to calculate taxes for similar vehicles of different ages.</p>
      <div class="pair">
        <label class="field"><span>Customs Value (KES)</span><input v-model="customsValue" inputmode="decimal" placeholder="e.g. 868,966" @input="customsValue = formatMoneyInput(customsValue)" /></label>
        <label class="field"><span>Engine CC</span><input v-model="crspEngineCc" type="number" min="0" placeholder="e.g. 1490; electric: 0" /></label>
      </div>
      <div class="pair">
        <label class="field"><span>Fuel Type</span><select v-model="crspFuel"><option v-for="option in fuelOptions" :key="option.value" :value="option.value">{{ option.label }}</option></select></label>
        <label class="field"><span>Vehicle Age</span><select v-model="crspAge"><option v-for="option in ageOptions" :key="option.value" :value="option.value">{{ option.label }}</option></select></label>
      </div>
      <button class="inked" type="button" @click="calculateCrspValue"><Icon name="lucide:search" aria-hidden="true" /> Find CRSP</button>
      <TaxBreakdown v-if="crspResult" title="CRSP Found" :rows="crspRows" :answer="['Original CRSP', formatKes(crspResult.crsp)]">
        <p>Use this CRSP value in the Vehicle Import tab to calculate taxes for similar vehicles of different ages.</p>
      </TaxBreakdown>
    </div>

    <p v-if="feedback" class="wrong" role="alert">{{ feedback }}</p>
  </section>
</template>

<style scoped>
/* Three tabs in a folder. */
.duty-calculator {
  overflow: hidden;
  border: 2.5px solid var(--ink);
  border-radius: var(--wonky);
  background: #fffdf8;
}
.tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-bottom: 2.5px solid var(--ink);
  background: #ffe3bf;
}
.tabs button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  min-width: 0;
  min-height: 3.5rem;
  padding: 0.5rem 0.25rem;
  font-size: 0.75rem;
  font-weight: 800;
  cursor: pointer;
  transition: background 0.2s;
}
.tabs button + button {
  border-left: 2.5px solid var(--ink);
}
.tabs button:hover {
  background: #ffd3a6;
}
.tabs [aria-selected="true"],
.tabs [aria-selected="true"]:hover {
  background: #ff8f70;
}
.fields {
  padding: clamp(1rem, 3vw, 2rem);
}
.pair {
  display: grid;
  gap: 1rem;
}
.again {
  color: #a8311f;
  font-weight: 800;
  text-decoration: underline;
  cursor: pointer;
}
.wrong {
  padding: 0 clamp(1rem, 3vw, 2rem) 1.25rem;
}
@media (min-width: 40rem) {
  .tabs button {
    flex-direction: row;
    gap: 0.5rem;
    font-size: 0.9rem;
  }
}
@media (min-width: 48rem) {
  .pair {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
