# newplanet blog

Hexo 8 + Butterfly 5.7 + Cloudflare Pages 的个人博客。

- 线上地址：https://newplanet.pages.dev
- 仓库：https://github.com/newplanet-tech/blog

---

## 一、每天只用这三条命令

在项目根目录（`C:\Users\12238\Desktop\Blog`）打开 PowerShell：

```powershell
npx hexo new "文章标题"   # 1. 新建一篇文章
npx hexo server           # 2. 本地预览 → http://localhost:4000
git add . ; git commit -m "post: 新文章" ; git push   # 3. 上线
```

`git push` 之后 Cloudflare 会自动构建，**3~5 分钟后线上更新**，不用手动部署。

> 端口被占用时用 `npx hexo server -p 4001`。

---

## 二、目录地图：什么文件管什么

| 想改什么 | 改哪个文件 |
|---|---|
| 站名、副标题、作者、域名 | `_config.yml` |
| 导航菜单、头像、首页大图、搜索、深浅色 | `themes/Butterfly/_config.yml` |
| 文章 | `source/_posts/*.md` |
| 说说 / 动态 | `source/_data/shuoshuo.yml` |
| 相册 | `source/_data/gallery.yml` |
| 音乐页 | `source/music/index.md` |
| 关于页 | `source/about/index.md` |
| 图片 | `source/images/` 下 |
| 整体配色、字号、卡片 | `source/css/butterfly-custom.css` |
| 各种特效（花瓣、拖尾…） | `source/js/site.js`、`source/js/site-extra.js` |
| 右侧 Dock、分类宫格 | `source/js/layout-extras.js` |
| 回到顶部、页脚运行时间 | `source/js/nav-extras.js` |
| 美化设置面板 | `source/js/settings-panel.js` |

**动过的文件都在 `source/` 和 `themes/Butterfly/` 里**，改坏了可以 `git checkout -- 文件名` 还原。

---

## 三、写文章

### 1. 新建

```powershell
npx hexo new "指针和数组的区别"
```

会在 `source/_posts/` 生成 `2026-11-29-指针和数组的区别.md`（中文文件名也能用，但建议改成英文，比如 `pointer-vs-array.md`，URL 更干净）。

### 2. front-matter（开头的 --- 之间）

```yaml
---
title: 指针和数组的区别          # 标题（必填）
date: 2026-11-29 20:30:00        # 时间（必填）
categories:                      # 分类（可多个，会自动生成分类页）
  - 学习笔记
tags:                            # 标签（可多个）
  - C语言
  - 指针
cover: /images/banner/cover2.webp  # 首页卡片封面（可选）
top: true                        # 置顶（可选，首页会显示 📌 并排最前）
---
```

> `---` 必须成对出现，少一个，整篇文章就解析失败、不会出现。

### 3. 正文常用写法

```markdown
## 二级标题
### 三级标题

普通段落。**加粗**、*斜体*、`行内代码`。

> 引用一段话

- 列表项一
- 列表项二

1. 有序一
2. 有序二

| 写法 | 结果 |
|---|---|
| `sizeof(arr)` | 整个数组大小 |

```c
int main(void) {
    printf("hello\n");
    return 0;
}
```

![图片说明](/images/posts/示意图.jpg)
```

### 4. 图片怎么放

1. 图片丢进 `source/images/posts/`（文件名用英文数字，别用中文和空格）
2. Markdown 里写 **以 `/` 开头**的路径：`![说明](/images/posts/xxx.jpg)`

选图建议：宽 1200~1600px、jpg/webp、单张 300KB 以内。

---

## 四、说说 / 相册 / 音乐

### 说说（`source/_data/shuoshuo.yml`）

```yaml
- author: 流转画
  avatar: /img/avatar.png
  date: 2026-11-30 21:00:00
  content: 今天把 DMA 双缓冲搞明白了。<b>支持 HTML</b>
  tags:
    - 学习
```

新增一条就复制一段改内容，然后 `git push`。页面地址 `/memos/`。

### 相册（`source/_data/gallery.yml`）

```yaml
- name: 山里
  desc: 雾散之前，山是软的
  cover: /images/cover/canyon.webp
  count: 8
  link: /2026/11/29/hello-world/   # 可选，点开跳到某篇文章
```

页面地址 `/photos/`。

### 音乐

- 首页悬浮球 / 音乐页播放的歌单 ID：改 `source/music/index.md` 里 iframe 的 `id=`
- 悬浮球那个歌单：改 `source/js/site.js` 第 8 行 `PLAYER_SRC` 里的 `id=`

换歌单 ID 的方法：网易云网页版打开歌单 → 分享 → 生成外链播放器 → 复制 `id=` 后面的数字。

---

## 五、站点与主题设置

### 站点（`_config.yml`）

```yaml
title: Break. Rebuild. Survive. Rise.
subtitle: '破而后立，无限进步'
description: '记录生活、照片视频与学习感悟，督促自己无限进步。'
author: '流转画'
url: https://newplanet.pages.dev   # 换域名后记得改这里
```

### 主题（`themes/Butterfly/_config.yml`）

```yaml
avatar:
  img: /img/avatar.png        # 头像：换成 source/img/你的照片.png

index_img: /images/banner/home.webp    # 首页全屏大图
default_top_img: /images/banner/page.webp  # 内页头图

subtitle:
  sub:
    - Break. Rebuild. Survive. Rise.
    - 破而后立，无限进步

menu:
  首页: / || fas fa-home
  归档: /archives/ || fas fa-archive
  标签: /tags/ || fas fa-tags
  说说: /memos/ || fas fa-comment-dots
  相册: /photos/ || fas fa-images
  音乐: /music/ || fas fa-music
  关于: /about/ || fas fa-heart
```

**换头像**：把图片放成 `source/img/avatar.png` 覆盖，或者改 `avatar.img` 指向新文件。

**换背景图**：替换 `source/images/banner/home.webp`（首页）或 `page.webp`（内页），保持文件名不变即可。

---

## 六、视觉调整

### 1. 美化设置面板（最简单）

页面右侧 Dock 点 **⚙**：

- 卡片不透明度 / 毛玻璃强度
- 背景模糊 / 饱和度 / 对比度 / 亮度
- 三个预设：清透 / 柔和 / 夜色

调整**实时生效、自动保存**在浏览器本地，不用改代码。

### 2. 改 CSS

主样式在 `source/css/butterfly-custom.css`，顶部定义了颜色变量：

```css
:root {
  --ink: #e6e8ec;      /* 主文字色 */
  --accent: #5b7c99;   /* 强调色（标题竖条、按钮、链接） */
  --radius: 14px;      /* 卡片圆角 */
}
```

比如想把强调色换成暖橙，只改 `--accent: #c98a5b;` 一处，全站跟着变。

### 3. 改完样式/脚本后记得升版本号

自定义的 CSS/JS 在主题配置里是带版本号注入的：

```yaml
- <link rel="stylesheet" href="/css/butterfly-custom.css?v=20261129c">
- <script src="/js/site.js?v=20261129c" data-pjax></script>
```

改了这些文件后，把 `v=` 后面的字符串换一下（比如 `20261129d`），
否则浏览器会继续用缓存里的旧文件，看起来像"改了没生效"。

### 4. 关掉某个特效

打开 `source/js/site.js`，找到 `function boot()`，把不想要的那一行注释掉：

```js
function boot() {
  initProgress();
  initReveal();
  initPetals();        // ← 花瓣，不想要就删掉这行
  initParallax();
  buildPlayer();
  initPjaxFade();
}
```

同样，`source/js/site-extra.js` 里控制：启动动画、逐字标题、点击涟漪、星光拖尾、导航自动隐藏。

---

## 七、上线与回滚

### 上线

```powershell
git add .
git commit -m "post: 新增文章"
git push
```

推送后 Cloudflare 自动构建（Settings 里已配 `NODE_VERSION=22`）。

### 看线上状态

- Cloudflare 控制台 → Workers & Pages → 项目 → Deployments
- 构建失败点进去看日志，最常见是依赖装不上或 Node 版本不对

### 回滚

```powershell
git log --oneline            # 看历史
git revert <commit-id>       # 撤销某次提交（会生成新提交）
git checkout -- 文件名        # 只还原某个文件
```

---

## 八、常见问题

| 现象 | 原因 / 解决 |
|---|---|
| 改了没生效 | 先 `npx hexo clean`，再硬刷新浏览器（Ctrl + F5）；pjax 会缓存页面 |
| 本地 4000 打不开 | 端口被占，换 `npx hexo server -p 4001` |
| 新文章不出现 | front-matter 的 `---` 没成对，或 date 写错格式 |
| 图片不显示 | 路径要以 `/` 开头，且文件确实在 `source/images/...` 下；文件名别用中文 |
| 中文变乱码 | 文件必须存成 UTF-8，别用记事本另存成 ANSI/GBK |
| 分类页 404 | 该分类下还没有文章，写了文章会自动生成 |
| 线上样式丢失 | 大概率是资源路径问题，看浏览器控制台哪个 404 |
| push 被拒绝 | 先 `git pull --rebase` 再 push |

---

## 九、备份

- 代码在 GitHub，**电脑坏了也不丢**
- 图片和文章都在 `source/` 里，跟着仓库一起备份
- 想本地打包：`git archive -o blog-backup.zip HEAD`
