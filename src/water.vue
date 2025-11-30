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
  viewer.scene.terrainProvider = await Cesium.createWorldTerrainAsync();
  const wmtsProvider = new Cesium.WebMapTileServiceImageryProvider({
    url : 'http://t0.tianditu.gov.cn/img_w/wmts?tk=63746a46bb9ea54c36b495b0b25e3ea3&REQUEST=GetTile&VERSION=1.0.0',
    layer : 'img',
    style : 'default',
    format : 'tiles',
    tileMatrixSetID : 'w'
  });
  const wmtsImageryLayer = new Cesium.ImageryLayer(wmtsProvider);
  viewer.imageryLayers.add(wmtsImageryLayer);
  const labelProvider = new Cesium.WebMapTileServiceImageryProvider({
    url : 'http://t0.tianditu.gov.cn/cia_w/wmts?tk=63746a46bb9ea54c36b495b0b25e3ea3',
    layer : 'cia',
    style : 'default',
    format : 'tiles',
    tileMatrixSetID : 'w'
  });
  const labelImageryLayer = new Cesium.ImageryLayer(labelProvider);
  viewer.imageryLayers.add(labelImageryLayer);
  const primitive = new Cesium.Primitive({
    geometryInstances : new Cesium.GeometryInstance({
      geometry : new Cesium.RectangleGeometry({
        rectangle : Cesium.Rectangle.fromDegrees(-180 , -90 , 180 , 90),
        vertexFormat : Cesium.EllipsoidSurfaceAppearance.VERTEX_FORMAT
      })
    }),
    appearance : new Cesium.EllipsoidSurfaceAppearance({
      aboveGround : true,
      material : new Cesium.Material({
        fabric : {
          type : 'Water',
          uniforms : {
            specularMap: '/1.png',
            normalMap: Cesium.buildModuleUrl('Assets/Textures/waterNormals.jpg'),
            frequency: 10000.0,
            animationSpeed: 0.1,
            amplitude: 1.0,
          }
        }
      })
    })
  })
  viewer.scene.primitives.add(primitive)
  // const vertexFormat = new Cesium.VertexFormat({
  //   position : true,
  //   st : true,
  //   normal : true
  // })
  // const box = new Cesium.BoxGeometry({
  //   vertexFormat : vertexFormat,
  //   maximum : new Cesium.Cartesian3(1000, 1000, 1000),
  //   minimum : new Cesium.Cartesian3(0, 0, 0)
  // });
  // const position = Cesium.Cartesian3.fromDegrees(113.234 , 23.345 , 0);
  // const boxInstance = new Cesium.GeometryInstance({
  //   geometry : box,
  //   modelMatrix : Cesium.Transforms.eastNorthUpToFixedFrame(position)
  // });
  // const boxPrimitive = new Cesium.Primitive({
  //   geometryInstances : boxInstance,
  //   appearance : new Cesium.MaterialAppearance({
  //     material : new Cesium.Material({
  //       fabric : {
  //         type : 'Water',
  //         uniforms : {
  //           specularMap: '/1.png',
  //           normalMap: Cesium.buildModuleUrl('Assets/Textures/waterNormals.jpg'),
  //           frequency: 10000.0,
  //           animationSpeed: 0.01,
  //           amplitude: 1.0,
  //         }
  //       },
  //     }),
  //   })
  // });
  // viewer.scene.primitives.add(boxPrimitive);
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