<template>
  <div>
    <div class="demo-block">
      <div class="demo-block__label">Profile placeholder</div>
      <div class="demo-row">
        <div class="demo-col" style="width: min(16rem, 100%)">
          <ASkeleton shape="circle" /><ASkeleton style="width: 55%" /><ASkeleton />
        </div>
      </div>
    </div>
    <div class="demo-block">
      <div class="demo-block__label">Static block</div>
      <div class="demo-row">
        <ASkeleton shape="block" :animated="false" />
      </div>
    </div>
  </div>
</template>
