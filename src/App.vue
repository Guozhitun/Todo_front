<template>
  <RouterView />
</template>

<style>
:root {
  color: #172033;
  background: #eef6f4;
  font-family: Inter, "Microsoft YaHei", "PingFang SC", Arial, sans-serif;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

* {
  box-sizing: border-box;
}

html,
body,
#app {
  min-width: 320px;
  min-height: 100%;
  margin: 0;
}

button,
input {
  font: inherit;
}

button {
  letter-spacing: 0;
}
</style>
