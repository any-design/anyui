# 设计令牌

AnyUI 的视觉语言围绕“可爱、清爽、现代”展开，并通过一组 CSS 自定义属性承载。每个组件都会读取这些变量并提供回退值，因此你可以通过覆盖少量变量来全局换肤，也可以只在某个子树内局部换肤。

所有令牌都定义在 `packages/vue/src/styles/theme/tokens.scss` 中，并随 `@any-design/anyui/styles/index.css`（或 `theme.css`）一起发布。

## 圆角尺度

饱满的圆角是 AnyUI 可爱感的基础。

| Token | 默认值 | 常见用途 |
| --- | --- | --- |
| `--a-radius-xs` | `6px` | 小型指示器、滑动高亮 |
| `--a-radius-sm` | `10px` | 输入框、菜单项、小控件 |
| `--a-radius` | `14px` | 按钮、消息、下拉面板 |
| `--a-radius-lg` | `18px` | 大按钮、抽屉 |
| `--a-radius-xl` | `22px` | 卡片、面板 |
| `--a-radius-full` | `999px` | 胶囊、圆点、圆形控件 |

## 控件与文字

| 尺寸 | 高度 | 圆角 |
| --- | --- | --- |
| 小 | `--a-control-height-sm` 32px | `--a-control-radius-sm` 10px |
| 默认 | `--a-control-height` 40px | `--a-control-radius` 14px |
| 大 | `--a-control-height-lg` 48px | `--a-control-radius-lg` 18px |

字号从 `--a-font-size-xs`、`--a-font-size-sm`、`--a-font-size` 到 `--a-font-size-lg`、`--a-font-size-xl`，分别为 12、13、14、16 和 18px。`--a-disabled-opacity` 控制禁用状态的透明度，`--a-skeleton-shine` 控制骨架屏高光。

`--a-control-outline` 控制未选中的复选框和单选框的轮廓。`--a-control-accent` 控制选中轮廓、单选圆点、滑块边缘及加载指示器的颜色。

`--a-primary-text` 用于表面上的彩色文字，`--a-primary-fill` 用于承载浅色文字的实色背景。`secondary`、`info`、`success`、`warn` 和 `danger` 也提供这两种令牌。自定义配色时，请在亮色、暗色和玻璃模式下分别检查对比度。

## 动效

| Token | 默认值 | 用途 |
| --- | --- | --- |
| `--anim-duration` | `200ms` | 标准过渡 |
| `--anim-duration-quick` | `120ms` | hover / press 反馈 |
| `--anim-duration-slow` | `320ms` | 弹入动画 |
| `--a-ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | 按压与弹入时的轻微回弹 |
| `--a-ease-soft` | `cubic-bezier(0.22, 0.61, 0.36, 1)` | 聚焦与颜色变化的柔和缓动 |

系统开启“减少动态效果”时，主题将上述三种过渡时长设为 `0ms`。加载圆点、旋转图标和进度指示器会保持可见，停止循环动画。

## 阴影

AnyUI 的阴影柔和、扩散，不制造尖锐边缘。每一层阴影都基于主题中的 `--shadow-*` alpha 色，因此会自动适配暗色模式。

| Token | 用途 |
| --- | --- |
| `--a-shadow-xs` | 行内元素，例如 tag、checkbox |
| `--a-shadow-sm` | 按钮、抬起的输入框 |
| `--a-shadow-md` | 卡片、下拉框、消息 |
| `--a-shadow-lg` | 浮层、悬浮卡片 |

彩色填充（例如 primary 按钮和彩色消息）还会使用同色系阴影；当你替换主题色时，这些阴影会自动跟随。

## 聚焦环

`--a-focus-ring` 的默认值是 `0 0 0 3px var(--primary-18)`，会应用在输入框和文本域的聚焦状态上。

## 表面抽象层

[液态玻璃](#liquid-glass)通过以下令牌区分大面板和小控件。

| Token | 默认值 | 含义 |
| --- | --- | --- |
| `--a-surface` | `var(--bg-bright)` | 卡片、菜单和弹窗的背景色 |
| `--a-surface-control` | `var(--bg-bright)` | 按钮、标签等小控件的背景色 |
| `--a-surface-sheen` | `none` | 面板的静态反光渐变 |
| `--a-control-sheen` | `none` | 小控件的静态高光 |
| `--a-surface-input` | `var(--bg-semi-light)` | 表单字段背景 |
| `--a-surface-border-color` | `transparent` | 表面的 1px 边线 |
| `--a-surface-backdrop` | `none` | `backdrop-filter` 值 |
| `--a-surface-highlight` | `0 0 #0000` | 内侧高光，也就是第一层 box-shadow |

## 菜单项状态

菜单与列表在悬停或选中时使用下列令牌。玻璃模式为选中项添加主题色和内侧高光。

| Token | Glass 行为 |
| --- | --- |
| `--a-item-hover-bg` | hover 时的半透明白色覆盖 |
| `--a-item-selected-bg` | 磨砂胶囊背景 |
| `--a-item-selected-gradient` | 选中项的静态高光渐变 |
| `--a-item-selected-color` | 选中文本颜色 |
| `--a-item-selected-text-shadow` | glass 下设置为 `none` |
| `--a-item-selected-highlight` | 内侧高光边缘 |
| `--a-item-selected-shadow` | 抬起选中项的柔和阴影 |

## Liquid glass

在根元素上启用全局样式。

```html
<html data-anyui-style="glass">
```

在容器上加类名可以只影响它的子树。

```html
<div class="a-glass">...</div>
```

大面板使用一层背景模糊和静态反光。按钮、输入框、步骤圆点与开关只绘制底色和高光。开关的轨道和滑块可以通过 `--a-switch-track` 与 `--a-switch-thumb` 调整。浅色和深色主题会分别调整辅助文字和强调色，便于在明暗不同的背景上阅读。

开启降低透明度、增强对比度或强制颜色时，玻璃面板改用不透明底色。不支持背景模糊的浏览器也会使用该回退样式。若列表中包含大量卡片，可以在列表容器上设置 `--a-surface-backdrop: none` 来关闭这些卡片的背景模糊。

渲染到 `<body>` 的浮层在局部容器外，需要开启全局样式才能使用玻璃效果。

## 覆盖令牌

令牌就是普通 CSS 自定义属性。只要在 AnyUI 样式之后覆盖即可：

```css
:root {
  /* 更圆的转角和更快的按压反馈 */
  --a-radius: 16px;
  --a-radius-xl: 26px;
  --anim-duration-quick: 100ms;
}
```

如果需要通过 SCSS 主题色生成 `--primary-*` / `--shadow-*` 等颜色变量，请继续阅读 [主题定制](./customization.md)。
