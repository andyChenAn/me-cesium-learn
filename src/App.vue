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
  // viewer.scene.terrainProvider = await Cesium.createWorldTerrainAsync();
  // const wmtsProvider = new Cesium.WebMapTileServiceImageryProvider({
  //   url : 'http://t0.tianditu.gov.cn/vec_w/wmts?tk=63746a46bb9ea54c36b495b0b25e3ea3&REQUEST=GetTile&VERSION=1.0.0',
  //   layer : 'vec',
  //   style : 'default',
  //   format : 'tiles',
  //   tileMatrixSetID : 'w'
  // });
  // const wmtsImageryLayer = new Cesium.ImageryLayer(wmtsProvider);
  // viewer.imageryLayers.add(wmtsImageryLayer);
  //   const labelProvider = new Cesium.WebMapTileServiceImageryProvider({
  //   url : 'http://t0.tianditu.gov.cn/cia_w/wmts?tk=63746a46bb9ea54c36b495b0b25e3ea3',
  //   layer : 'cia',
  //   style : 'default',
  //   format : 'tiles',
  //   tileMatrixSetID : 'w'
  // });
  // const labelImageryLayer = new Cesium.ImageryLayer(labelProvider);
  // viewer.imageryLayers.add(labelImageryLayer);
  viewer.camera.setView({
    destination : Cesium.Cartesian3.fromDegrees(140.067171, 36.26186 , 1000000)
  });


  const pointPrimitives = new Cesium.PointPrimitiveCollection();
  viewer.scene.primitives.add(pointPrimitives);
  const clusterPrimitives = new Cesium.PointPrimitiveCollection({
    blendOption : Cesium.BlendOption.TRANSLUCENT
  });
  viewer.scene.primitives.add(clusterPrimitives);
  const labelPrimitives = new Cesium.LabelCollection({
    scene : viewer.scene,
    blendOption : Cesium.BlendOption.TRANSLUCENT
  });
  viewer.scene.primitives.add(labelPrimitives);
  const textPrimitives = new Cesium.LabelCollection({
    scene : viewer.scene
  });
  viewer.scene.primitives.add(textPrimitives);

  const clusterConfig = {
    enabled : true,
    pixelRange : 80,
    minimumClusterSize : 2,
    algorithm : 'grid'
  };
  let points: any[] = [];
  let texts: any[] = [];
  let clusters: any[] = [];
  let labelClusters: any[] = [];

  const heightToZoom = (height: number) => { 
    var A = 40487.57; 
    var B = 0.00007096758; 
    var C = 91610.74; 
    var D = -40467.74; 
    return Math.round(D+(A-D)/(1+Math.pow(height/C, B))) > 0 ? Math.round(D+(A-D)/(1+Math.pow(height/C, B))) : 0;
  } 

  const updateClusters = () => {
    clusterPrimitives.removeAll();
    labelPrimitives.removeAll();
    clusters = [];
    if (!clusterConfig.enabled || points.length === 0) {
      points.map(point => {
        point.point.show = true;
      });
      texts.map(text => {
        text.point.show = true;
      })
      return;
    }
    points.map(point => {
      point.point.show = false;
    });
    texts.map(text => {
      text.point.show = false;
    })
    if (clusterConfig.algorithm === 'grid') {
      clusters = calculateGridClusters(points);
      labelClusters = calculateLabelGridClusters(texts);
    }
    clusters.map(cluster => {
      if (cluster.points.length >= clusterConfig.minimumClusterSize) {
        createClusterPoint(cluster);
      } else {
        // 如果小于最小聚合点数量，那么就直接显示全部
        cluster.points.map((point: any) => {
          point.point.show = true;
        })
      }
    });
    // labelClusters.map(cluster => {
    //   if (cluster.points.length >= clusterConfig.minimumClusterSize) {
    //     // createClusterPoint(cluster);
    //   } else {
    //     // 如果小于最小聚合点数量，那么就直接显示全部
    //     cluster.points.map((point: any) => {
    //       point.point.show = true;
    //     })
    //   }
    // });
  }

  const createClusterPoint = (cluster: any) => {
    const count = cluster.points.length;
    const width = (count + '').length * 14;
    const pixelSize = width <= 30 ? 30 : width;
    const clusterPoint = clusterPrimitives.add({
      position : Cesium.Cartesian3.fromDegrees(cluster.centerLon , cluster.centerLat),
      pixelSize : pixelSize,
      color : Cesium.Color.BLUE,
      outlineColor: Cesium.Color.WHITE,
      outlineWidth: 2,
      heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
      clampToGround : true,
      clusterData : {
        points: cluster.points,
        center: [cluster.centerLon, cluster.centerLat],
        count: count
      }
    });
    labelPrimitives.add({
      position : Cesium.Cartesian3.fromDegrees(cluster.centerLon , cluster.centerLat),
      text : count + '',
      font : '16px Arial',
      fillColor: Cesium.Color.WHITE,
      outlineColor: Cesium.Color.BLACK,
      outlineWidth: 3,
      pixelOffset: new Cesium.Cartesian2(0, 0),
      heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
      verticalOrigin: Cesium.VerticalOrigin.CENTER,
      horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
      // @ts-ignore
      clusterData : {
        points: cluster.points,
        center: [cluster.centerLon, cluster.centerLat],
        count: count
      }
    })
    clusters.push({
      point : clusterPoint,
      data : cluster
    });
  }

  const calculateGridClusters = (points: any[]) => {
    let height = Math.ceil(viewer.camera.positionCartographic.height);
    const zoom = heightToZoom(height);
    const clusters: any = [];
    const size = clusterConfig.pixelRange / Math.pow(2 , zoom);
    const grid: any = {};
    points.map(point => {
      const [ longitude , latitude ] = point.position;
      const gridX = Math.floor(longitude / size);
      const gridY = Math.floor(latitude / size);
      const gridKey = `${gridX},${gridY}`;
      if (!grid[gridKey]) {
        grid[gridKey] = {
          points : [],
          centerLon : 0,
          centerLat : 0
        }
      }
      grid[gridKey].points.push(point);
      grid[gridKey].centerLon += longitude;
      grid[gridKey].centerLat += latitude;
    })
    Object.keys(grid).map(key => {
      const cluster = grid[key];
      const count = cluster.points.length;
      if (count > 0) {
        cluster.centerLon = cluster.centerLon / count;
        cluster.centerLat = cluster.centerLat / count;
        clusters.push(cluster)
      }
    });
    return clusters;
  }
  const calculateLabelGridClusters = (points: any[]) => {
    let height = Math.ceil(viewer.camera.positionCartographic.height);
    const zoom = heightToZoom(height);
    const clusters: any = [];
    const size = clusterConfig.pixelRange / Math.pow(2 , zoom);
    const grid: any = {};
    points.map(point => {
      const [ longitude , latitude ] = point.position;
      const gridX = Math.floor(longitude / size);
      const gridY = Math.floor(latitude / size);
      const gridKey = `${gridX},${gridY}`;
      if (!grid[gridKey]) {
        grid[gridKey] = {
          points : [],
          centerLon : 0,
          centerLat : 0
        }
      }
      grid[gridKey].points.push(point);
      grid[gridKey].centerLon += longitude;
      grid[gridKey].centerLat += latitude;
    })
    Object.keys(grid).map(key => {
      const cluster = grid[key];
      const count = cluster.points.length;
      if (count > 0) {
        cluster.centerLon = cluster.centerLon / count;
        cluster.centerLat = cluster.centerLat / count;
        clusters.push(cluster)
      }
    });
    return clusters;
  }
  
  fetch('https://gw.alipayobjects.com/os/basement_prod/d3564b06-670f-46ea-8edb-842f7010a7c6.json').then(res => res.json()).then((res) => {
    res.features.map((item: any , index: number) => {
      const position = Cesium.Cartesian3.fromDegreesArray(item.geometry.coordinates.slice(0 , -1))[0];
      const longitude = item.geometry.coordinates[0];
      const latitude = item.geometry.coordinates[1];
      const point = pointPrimitives.add({
        position : position,
        color : Cesium.Color.RED,
        pixelSize : 20,
        show : true,
        outlineColor : Cesium.Color.YELLOW,
        outlineWidth : 2.0,
        id : `point-${index}`
      });
      const text = textPrimitives.add({
        position : position,
        text : '离开世界发生了',
        show : true,
        font : '16px Arial',
        pixelOffset: new Cesium.Cartesian2(0, -20),
        fillColor: Cesium.Color.WHITE,
        outlineColor: Cesium.Color.BLACK,
        verticalOrigin: Cesium.VerticalOrigin.CENTER,
        horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
        outlineWidth: 3,
        id : `point-text-${index}`
      })
      points.push({
        id : point.id,
        position : [longitude , latitude],
        point : point
      });
      texts.push({
        id : text.id,
        position : [longitude , latitude],
        point : text
      })
    });
    updateClusters();
  });
  viewer.camera.changed.addEventListener(updateClusters);
})
</script>
<style lang='less' scoped>
#map {
  width: 100%;
  height: 100%;
}
</style>