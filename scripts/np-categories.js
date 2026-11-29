'use strict';

// 生成分类数据，供首页「分类宫格」使用
hexo.extend.generator.register('np_categories', function (locals) {
  var cats = locals.categories.toArray().map(function (c) {
    return { name: c.name, count: c.length, path: c.path };
  });
  return {
    path: 'np-cats.json',
    data: JSON.stringify(cats)
  };
});
