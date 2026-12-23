<template>
  <!-- Wide tables scroll sideways on phones; the tab stop lets a keyboard do it too. -->
  <div class="overflow-x-auto" tabindex="0">
    <table><slot /></table>
  </div>
</template>
