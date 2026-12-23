<script setup lang="ts">
type FormField = {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "textarea" | "select" | "hidden";
  placeholder?: string;
  value?: string;
  required?: boolean;
  options?: string[];
};
const props = defineProps<{
  id: string;
  pageName: string;
  title?: string;
  intro?: string;
  submitLabel?: string;
  successMessage?: string;
  fields: FormField[];
}>();

const form = reactive<Record<string, string>>({ page_name: props.pageName });
for (const field of props.fields) form[field.name] = field.value || "";
const visible = computed(() => props.fields.filter(({ type }) => type !== "hidden"));
const hidden = computed(() => props.fields.filter(({ type }) => type === "hidden"));

const errors = ref(new Set<string>());
const feedback = ref("");
const failed = ref(false);
const sending = ref(false);
const box = useTemplateRef<HTMLElement>("box");
const { missing, answer, reset } = useRecaptcha(box);

const COMPLETE: Record<string, string> = { name: "name", email: "email", phone: "tel" };
const complete = ({ type, name }: FormField) => COMPLETE[type === "email" ? "email" : name];

function validate() {
  const wrong = new Set(props.fields.filter(({ name, required }) => required && !form[name]?.trim()).map(({ name }) => name));
  if ((form.name || "").trim().length < 2) wrong.add("name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((form.email || "").trim())) wrong.add("email");
  if (form.phone && !isPhone(form.phone)) wrong.add("phone");
  errors.value = wrong;
  return !wrong.size;
}

function say(text: string, wrong: boolean) {
  feedback.value = text;
  failed.value = wrong;
}

async function submit() {
  say("", false);
  const captcha = await answer();
  if (!validate() || !captcha) return say("Please fill in all required fields correctly.", true);
  sending.value = true;
  try {
    await $fetch("/api/contact", { method: "POST", body: { ...form, "g-recaptcha-response": captcha } });
    say(props.successMessage || "Request received. We will get back to you shortly.", false);
    for (const key of Object.keys(form)) if (key !== "page_name") form[key] = "";
  } catch (error: unknown) {
    say(error instanceof Error ? error.message : "Failed to send. Please try again or email us directly.", true);
  } finally {
    reset();
    sending.value = false;
  }
}
</script>

<template>
  <form :id="id" class="fields" novalidate @submit.prevent="submit">
    <header v-if="title || intro">
      <h3 v-if="title">{{ title }}</h3>
      <p v-if="intro" class="content-text">{{ intro }}</p>
    </header>
    <input type="hidden" name="page_name" :value="pageName" />
    <input v-for="field in hidden" :key="field.name" v-model="form[field.name]" type="hidden" :name="field.name" />
    <div v-for="field in visible" :key="field.name" class="field">
      <label :for="`${id}-${field.name}`" :class="{ required: field.required }">{{ field.label }}</label>
      <textarea
        v-if="field.type === 'textarea'"
        :id="`${id}-${field.name}`"
        v-model="form[field.name]"
        :name="field.name"
        :placeholder="field.placeholder"
        :required="field.required"
        :aria-invalid="errors.has(field.name)"
        rows="3"
      />
      <select
        v-else-if="field.type === 'select'"
        :id="`${id}-${field.name}`"
        v-model="form[field.name]"
        :name="field.name"
        :required="field.required"
        :aria-invalid="errors.has(field.name)"
      >
        <option value="" disabled hidden>{{ field.placeholder || field.label }}</option>
        <!-- Some lists start with their own label, marked with a star. It isn't an answer. -->
        <option v-for="option in field.options" :key="option" :value="option" :disabled="option.endsWith('*')">{{ option }}</option>
      </select>
      <input
        v-else
        :id="`${id}-${field.name}`"
        v-model="form[field.name]"
        :name="field.name"
        :type="field.type"
        :placeholder="field.placeholder"
        :required="field.required"
        :aria-invalid="errors.has(field.name)"
        :autocomplete="complete(field)"
        :inputmode="field.name === 'phone' ? 'tel' : undefined"
        @input="field.name === 'phone' && (form.phone = formatPhone(form.phone || ''))"
      />
      <p v-if="errors.has(field.name)" class="wrong">Required or invalid value</p>
    </div>
    <div ref="box" class="recaptcha" />
    <p v-if="missing" class="wrong">Please verify you are human.</p>
    <button type="submit" class="inked" :disabled="sending"><Icon name="lucide:send" aria-hidden="true" /> {{ sending ? "Sending..." : submitLabel || "Send quote request" }}</button>
    <p v-if="feedback" :class="failed ? 'wrong' : 'right'" role="status" aria-live="polite">{{ feedback }}</p>
  </form>
</template>

<style scoped>
header {
  margin-bottom: 0.5rem;
}
h3 {
  margin-bottom: 0.75rem;
}
/* Room for Google's box, so nothing moves when it arrives. */
.recaptcha {
  min-height: 5rem;
}
</style>
