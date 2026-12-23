<template>
  <div class="story">
    <a href="#main-content" class="skip">Skip to main content</a>
    <SiteHeader />
    <main id="main-content"><slot /></main>
    <SiteFooter />
    <ButterflyLoop />
  </div>
</template>
