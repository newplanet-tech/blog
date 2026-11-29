---
title: 音乐
date: 2026-11-29 22:00:00
comments: false
---

写代码的时候听的歌。下面这个播放器是网易云的官往外链，**不需要登录、不需要后端**。

## 换成你自己的歌单（1 分钟）

1. 网易云网页版打开你的歌单，点「分享」→「生成外链播放器」
2. 复制里面 `id=` 后面那串数字
3. 把下面 iframe 里的 `3778678` 换掉即可

```html
<iframe frameborder="no" border="0" marginwidth="0" marginheight="0"
        width=100% height=430
        src="//music.163.com/outchain/player?type=0&id=3778678&auto=0&height=430">
</iframe>
```

## 播放器

<iframe frameborder="no" border="0" marginwidth="0" marginheight="0"
        width="100%" height="430"
        src="//music.163.com/outchain/player?type=0&id=3778678&auto=0&height=430">
</iframe>

> 说明：这里默认放的是云音乐热歌榜，换成自己的歌单更有味道。手动播放，不会自动响。
