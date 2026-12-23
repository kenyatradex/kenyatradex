<script setup lang="ts">
import { fuelLabel, searchVehicles, type Vehicle } from "~/utils/vehicle-crsp";

const emit = defineEmits<{ select: [vehicle: Vehicle] }>();

const LIMIT = 20;
const dialog = useTemplateRef("dialog");
const vehicles = shallowRef<Vehicle[]>([]);
const failed = ref(false);
const query = ref("");
const make = ref("");
const model = ref("");

const unique = (list: string[]) => [...new Set(list)].sort();
const makes = computed(() => unique(vehicles.value.map((v) => v.make)));
const models = computed(() =>
  make.value ? unique(vehicles.value.filter((v) => v.make === make.value).map((v) => v.model)) : [],
);
watch(make, () => (model.value = ""));

const asked = computed(() => !!query.value.trim() || !!make.value);
const results = computed(() =>
  asked.value ? searchVehicles(vehicles.value, query.value, { make: make.value, model: model.value }) : [],
);
const status = computed(() => {
  const count = results.value.length;
  if (failed.value)
    return "Vehicle search is temporarily unavailable. Close this window and enter CRSP manually; the calculator remains available.";
  if (!vehicles.value.length) return "Loading vehicle references…";
  if (!asked.value)
    return `${vehicles.value.length} vehicle variants available. Enter a chassis code or choose a make to begin.`;
  if (!count)
    return "No matching reference yet. Check the spelling or use make and model. You can still enter CRSP manually or use Reverse CRSP with a customs value.";
  return `${count} matching variant${count === 1 ? "" : "s"}${count > LIMIT ? "; showing the first 20. Refine your search." : ". Confirm your variant before selecting."}`;
});

const number = (value: number, digits = 0) =>
  new Intl.NumberFormat("en-KE", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);

function details(v: Vehicle) {
  const years = v.sourceYears.length
    ? `Source year${v.sourceYears.length === 1 ? "" : "s"}: ${v.sourceYears.join(", ")}`
    : "Direct CRSP reference; manufacture year not supplied";
  const others =
    v.sameCodeAlternatives > 1 ? " · Other grades/specifications share this code; compare the exact variant." : "";
  return `${v.engineCc ? `${number(v.engineCc)} cc` : "Electric / cc not applicable"} · Powertrain: ${fuelLabel(v)} · ${years}${others}`;
}

async function open() {
  dialog.value?.showModal();
  if (vehicles.value.length) return;
  failed.value = false;
  try {
    vehicles.value = (await $fetch<{ vehicles: Vehicle[] }>("/assets/vehicle-crsp-data.json")).vehicles;
  } catch {
    failed.value = true;
  }
}

function use(vehicle: Vehicle) {
  emit("select", vehicle);
  dialog.value?.close();
}

defineExpose({ open });
</script>

<template>
  <dialog
    ref="dialog"
    class="m-auto max-h-[90dvh] w-[min(44rem,calc(100%-2rem))] rounded-3xl border-[2.5px] border-[var(--color-ink)] bg-[#fffaf3] p-5 text-[var(--color-text-primary)] backdrop:bg-black/60 sm:p-7"
    aria-labelledby="crsp-search-title"
    @click.self="dialog?.close()"
  >
    <div class="flex items-start justify-between gap-4">
      <h2 id="crsp-search-title" class="text-2xl font-extrabold">Find your vehicle’s CRSP</h2>
      <button type="button" class="min-h-11 px-2 font-bold underline" @click="dialog?.close()">Close</button>
    </div>
    <p class="content-text mt-2">
      Search chassis/model code first, for example DBA-NZE161G or NZE161G. No code? Search by make and model.
    </p>
    <div class="duty-calculator mt-4 grid gap-4 sm:grid-cols-2">
      <label class="grid gap-2 font-bold sm:col-span-2">
        Chassis code, make or model
        <input
          v-model="query"
          type="search"
          autocomplete="off"
          maxlength="80"
          placeholder="e.g. NZE161G, Toyota Fielder, BMW M240"
          class="min-h-12 w-full bg-white px-4"
        />
      </label>
      <label class="grid gap-2 font-bold">
        Make
        <select v-model="make" class="min-h-12 w-full bg-white px-4">
          <option value="">All makes</option>
          <option v-for="name in makes" :key="name">{{ name }}</option>
        </select>
      </label>
      <label class="grid gap-2 font-bold">
        Model
        <select v-model="model" :disabled="!make" class="min-h-12 w-full bg-white px-4">
          <option value="">All models</option>
          <option v-for="name in models" :key="name">{{ name }}</option>
        </select>
      </label>
    </div>
    <p class="content-text mt-4" role="status">{{ status }}</p>
    <ul class="mt-2 divide-y divide-[var(--color-border)]" aria-label="Matching vehicles">
      <li v-for="v in results.slice(0, LIMIT)" :key="v.id" class="py-4">
        <h3 class="font-extrabold">{{ v.make }} {{ v.model }}</h3>
        <p class="font-bold">{{ v.chassisCode || "Chassis code not recorded — make/model match only" }}</p>
        <p class="content-text text-sm">{{ details(v) }}</p>
        <p class="mt-1 font-bold">Reference CRSP: KES {{ number(v.crspKes, 2) }}</p>
        <p v-if="v.hasDifferentValues" class="content-text text-sm">
          Higher CRSP selected from matching source records.
        </p>
        <button
          type="button"
          class="mt-2 min-h-11 rounded-xl bg-[var(--color-brand-navy)] px-4 font-bold text-white"
          @click="use(v)"
        >
          Use this CRSP
        </button>
      </li>
    </ul>
    <p class="content-text mt-4 text-sm">
      Reference CRSPs derived from supplied customs rulings or supplied directly, not a complete official KRA price
      list. Confirm the exact variant and applicable ruling. Manufacture years shown describe the source records, not
      import eligibility.
    </p>
    <p class="content-text mt-2 text-sm">
      Selecting a vehicle fills CRSP, engine cc and recorded fuel/powertrain. Check or change these inputs, then choose
      the vehicle’s age. Selection does not calculate taxes automatically.
    </p>
  </dialog>
</template>
