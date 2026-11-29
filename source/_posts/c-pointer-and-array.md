---
title: 指针与数组：一次把话说清楚
date: 2026-11-29 20:30:00
categories:
  - 学习笔记
tags:
  - C语言
  - 指针
cover: /images/banner/cover2.webp
top: true
---

这是一篇示例文章，演示**分类、标签、代码块、本地图片**四件事怎么写。

## 一句话结论

> 数组名在大多数表达式里会**退化**成指向首元素的指针，但它本身不是指针：`sizeof(数组名)` 得到的是整个数组的字节数。

## 代码

```c
#include <stdio.h>

int main(void) {
    int arr[4] = {1, 2, 3, 4};
    int *p = arr;

    printf("sizeof(arr) = %zu\n", sizeof(arr));   // 16（4 个 int）
    printf("sizeof(p)   = %zu\n", sizeof(p));     // 8（指针本身）
    printf("p[1] = %d, *(p+1) = %d\n", p[1], *(p + 1));

    return 0;
}
```

## 插入本地图片

图片放在 `source/images/posts/` 目录下，文件名保持英文，Markdown 里用**以 `/` 开头**的站点路径引用：

```markdown
![图片说明](/images/posts/demo-1.jpg)
```

实际效果：

![指针与数组示意](/images/posts/demo-1.jpg)

再来一张，验证多图排版：

![内存布局示意](/images/posts/demo-2.jpg)

## 踩坑记录

| 写法 | 结果 |
|---|---|
| `int *p = arr;` | 合法，指向首元素 |
| `arr = p;` | 编译错误，数组名不是左值 |
| `sizeof(arr)` | 整个数组大小 |
| `sizeof(p)` | 指针大小 |

占位文字结束，等有真实内容再替换。
