<!---
  @author: andy
  @description: 地图
-->
<template>
  <div id="map"></div>
</template>
<script lang='ts' setup>
import { onMounted } from 'vue';
import * as Cesium from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';
Cesium.Ion.defaultAccessToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJhNDNkZDlkMS0xZmY1LTQyZmItYjg0Mi05NTg1MzIyZWRkMGYiLCJpZCI6MTA2MjEyLCJpYXQiOjE2NjE3NTU5NDN9.bIn5oYgDP3GTchzJb4IovhLT1CFv-zbj-mdCzFY8u0U";
(window as any).CESIUM_BASE_URL = '/cesium';
// 地图的默认视图矩形，中国
Cesium.Camera.DEFAULT_VIEW_RECTANGLE = Cesium.Rectangle.fromDegrees(
  // 西边的经度
  89.5,
  //南边的纬度
  20.4,
  // 东边的经度
  110.4,
  // 北边的纬度
  61.2
);
let viewer: Cesium.Viewer;
onMounted(async () => {
  viewer = new Cesium.Viewer("map" , {
    // 消息盒子，是一个iframe，一般不会使用
    infoBox : false,
    // 回到首页按钮
    homeButton : false,
    // 地址查询按钮
    geocoder : false,
    // 帮助按钮
    navigationHelpButton : false,
    // 时间轴
    timeline : false,
    // 是否播放动画
    animation : false
  });
  viewer.scene.globe.depthTestAgainstTerrain = true;
  viewer.scene.terrainProvider = await Cesium.createWorldTerrainAsync({
    requestVertexNormals : true
  });
  
  // const wmtsProvider = new Cesium.WebMapTileServiceImageryProvider({
  //   url : 'http://t0.tianditu.gov.cn/img_w/wmts?tk=63746a46bb9ea54c36b495b0b25e3ea3&REQUEST=GetTile&VERSION=1.0.0',
  //   layer : 'img',
  //   style : 'default',
  //   format : 'tiles',
  //   tileMatrixSetID : 'w'
  // });
  // const wmtsImageryLayer = new Cesium.ImageryLayer(wmtsProvider);
  // viewer.imageryLayers.add(wmtsImageryLayer);
  // const labelProvider = new Cesium.WebMapTileServiceImageryProvider({
  //   url : 'http://t0.tianditu.gov.cn/cia_w/wmts?tk=63746a46bb9ea54c36b495b0b25e3ea3',
  //   layer : 'cia',
  //   style : 'default',
  //   format : 'tiles',
  //   tileMatrixSetID : 'w'
  // });
  // const labelImageryLayer = new Cesium.ImageryLayer(labelProvider);
  // viewer.imageryLayers.add(labelImageryLayer);
  // 创建一个Canvas来生成渐变图像
  const createImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 100;
    canvas.height = 1;
    const context = canvas.getContext('2d') as CanvasRenderingContext2D;
    // 创建线性渐变
    const gradient = context.createLinearGradient(0, 0, 100, 0);
    const aspectRamp = [0.0, 0.2, 0.4, 0.6, 0.8, 0.9, 1.0];
    gradient.addColorStop(aspectRamp[0], "#000000"); //black
    gradient.addColorStop(aspectRamp[1], "#2747E0"); //blue
    gradient.addColorStop(aspectRamp[2], "#D33B7D"); //pink
    gradient.addColorStop(aspectRamp[3], "#D33038"); //red
    gradient.addColorStop(aspectRamp[4], "#FF9742"); //orange
    gradient.addColorStop(aspectRamp[5], "#ffd700"); //yellow
    gradient.addColorStop(aspectRamp[6], "#ffffff"); //white

    // 填充Canvas
    context.fillStyle = gradient;
    context.fillRect(0, 0, 100, 1);

    // 将Canvas转换为图片URL
    return canvas.toDataURL();
  }
  viewer.scene.globe.material = Cesium.createElevationBandMaterial({
    scene : viewer.scene,
      layers : [
          {
          entries : [{
              height : 4000.0,
              color : new Cesium.Color(1.0, 0.0, 0.0, 0.5)
          }, {
              height : 8848.0,
              color : new Cesium.Color(1.0, 0.0, 0.0, 0.5)
          }]
      }]
  });
  viewer.camera.setView({
  destination: new Cesium.Cartesian3(
    282157.6960889096,
    5638892.465594703,
    2978736.186473513,
  ),
  orientation: {
    heading: 4.747266966349747,
    pitch: -0.2206998858596192,
    roll: 6.280340554587955,
  },
});
  // viewer.camera.setView({
  //   destination : Cesium.Cartesian3.fromDegrees(113.234 , 23.305 , 10000),
  //   orientation : {
  //     pitch : Cesium.Math.toRadians(-60),
  //     roll : 0,
  //   }
  // })
})
</script>
<style lang='less' scoped>
#map {
  width: 100%;
  height: 100%;
}
</style>