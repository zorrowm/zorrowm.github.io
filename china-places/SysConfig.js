// 可在部署后直接修改，无需重新构建。
globalThis.SysConfig = {
  UI: {
    SiteTitle: "中国地名 · 多引擎地图工作台"
  },
  // xframelib 在模块加载时读取此对象；本示例不接入后台服务。
  ServiceURL: {},
  MapDemo: {
    styleUrl: "https://china-places.ysgis.com/annolayer-maplibre-style.json",
    center: [104.1312655, 35.4886505],
    zoom: 3.3
  }
};

document.title = globalThis.SysConfig.UI.SiteTitle;
