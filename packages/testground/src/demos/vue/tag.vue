<template>
  <div>
    <div class="demo-block">
      <div class="demo-block__label">Sizes</div>
      <div class="demo-row">
        <a-tag size="small">small</a-tag>
        <a-tag>default</a-tag>
        <a-tag size="large">large</a-tag>
      </div>
    </div>
    <div class="demo-block">
      <div class="demo-block__label">Round &amp; Custom Color</div>
      <div class="demo-row">
        <a-tag round>round</a-tag>
        <a-tag color="var(--a-primary-text)">custom color</a-tag>
        <a-tag round color="#9e164b" bgColor="#ffe2ec">custom bg</a-tag>
      </div>
    </div>
  </div>
</template>
