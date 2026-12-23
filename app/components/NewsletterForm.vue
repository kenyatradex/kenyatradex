<script setup lang="ts">
defineProps<{ title?: string; body?: string }>();

const NEWS: Record<string, string> = {
  confirmed: "Your subscription is confirmed. You will receive the next monthly update.",
  unsubscribed: "You have been unsubscribed from Kenya Tradex updates.",
};
const name = ref("");
const email = ref("");
/** Hidden from people; only robots fill it in. */
const website = ref("");
const feedback = ref(NEWS[String(useRoute().query.newsletter)] || "");
const failed = ref(false);
const sending = ref(false);
const box = useTemplateRef<HTMLElement>("box");
const { missing, answer, reset } = useRecaptcha(box);

function say(text: string, wrong: boolean) {
  feedback.value = text;
  failed.value = wrong;
}

async function submit() {
  say("", false);
  const captcha = await answer();
  if (!captcha) return say("Please complete the reCAPTCHA verification.", true);
  sending.value = true;
  try {
    await $fetch("/api/newsletter", {
      method: "POST",
      body: { name: name.value, email: email.value, website: website.value, source: "Blog Newsletter Signup", "g-recaptcha-response": captcha },
    });
    say("Check your inbox for a confirmation link if one is needed.", false);
    name.value = "";
    email.value = "";
  } catch (error: unknown) {
    say(error instanceof Error ? error.message : "Subscription failed. Please try again.", true);
  } finally {
    reset();
    sending.value = false;
  }
}
</script>

<template>
  <section class="site-container news">
    <div>
      <p class="eyebrow">Newsletter</p>
      <h2>{{ title || "Stay Informed on Trade Regulations" }}</h2>
      <p>{{ body || "Get monthly updates on customs policy changes, new import regulations, and practical logistics tips delivered to your inbox. No spam, unsubscribe anytime." }}</p>
    </div>
    <form class="fields" @submit.prevent="submit">
      <div class="trap" aria-hidden="true"><input v-model="website" type="text" tabindex="-1" autocomplete="off" /></div>
      <input v-model="name" type="text" name="name" placeholder="Your name" autocomplete="name" aria-label="Your name" />
      <input v-model="email" type="email" name="email" placeholder="Your email address" autocomplete="email" aria-label="Email address" required />
      <div ref="box" />
      <p v-if="missing && !feedback" class="wrong">Please complete the reCAPTCHA verification.</p>
      <button type="submit" class="inked" :disabled="sending"><Icon name="lucide:send" aria-hidden="true" /> {{ sending ? "Subscribing..." : "Subscribe to Updates" }}</button>
      <p v-if="feedback" :class="failed ? 'wrong' : 'right'" role="status">{{ feedback }}</p>
    </form>
  </section>
</template>

<style scoped>
.news {
  display: grid;
  align-items: center;
  gap: 2rem;
  padding-bottom: 2.5rem;
}
h2 {
  margin-bottom: 1rem;
}
h2 + p {
  max-width: 60ch;
  font-weight: 500;
}
.trap {
  position: absolute;
  overflow: hidden;
  width: 1px;
  height: 1px;
  clip-path: inset(50%);
}
@media (min-width: 64rem) {
  .news {
    grid-template-columns: 3fr 2fr;
    gap: 3.5rem;
  }
}
</style>
