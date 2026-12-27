// import axios from "axios";
import fetchJsonp from "fetch-jsonp";

/**
 * 音乐播放器
 */

// 获取音乐播放列表
export const getPlayerList = async (server, type, id) => {
  const res = await fetch(
    `${import.meta.env.VITE_SONG_API}?server=${server}&type=${type}&id=${id}`,
  );
  const data = await res.json();

  if (data[0].url.startsWith("@")) {
    // eslint-disable-next-line no-unused-vars
    const [handle, jsonpCallback, jsonpCallbackFunction, url] = data[0].url.split("@").slice(1);
    const jsonpData = await fetchJsonp(url).then((res) => res.json());
    const domain = (
      jsonpData.req_0.data.sip.find((i) => !i.startsWith("http://ws")) ||
      jsonpData.req_0.data.sip[0]
    ).replace("http://", "https://");

    return data.map((v, i) => ({
      name: v.name || v.title,
      artist: v.artist || v.author,
      url: domain + jsonpData.req_0.data.midurlinfo[i].purl,
      cover: v.cover || v.pic,
      lrc: v.lrc,
    }));
  } else {
    return data.map((v) => ({
      name: v.name || v.title,
      artist: v.artist || v.author,
      url: v.url,
      cover: v.cover || v.pic,
      lrc: v.lrc,
    }));
  }
};

/**
 * 一言
 */

// 获取一言数据
export const getHitokoto = async () => {
  const res = await fetch("https://v1.hitokoto.cn");
  return await res.json();
};

/**
 * 天气（经自建 API 代理，无需前端 Key）
 */

// API 服务地址，默认为 Serv00 上的正式接口
const apiBase = import.meta.env.VITE_API_BASE || "https://api.maorila.cc.cd";

// 获取访客定位 + 实时天气
export const getWeatherInfo = async () => {
  const geoRes = await fetch(`${apiBase}/api/geoip`);
  const geo = await geoRes.json();
  if (!geo.ok) throw new Error(geo.error?.message || "地区查询失败");

  const { city, latitude, longitude } = geo.data;

  // 优先按城市名查询（返回中文名称），失败时回退经纬度
  let res;
  if (city) {
    res = await fetch(`${apiBase}/api/weather?city=${encodeURIComponent(city)}`);
    if (!res.ok) res = null;
  }
  if (!res) {
    res = await fetch(`${apiBase}/api/weather?lat=${latitude}&lon=${longitude}`);
  }
  const result = await res.json();
  if (!result.ok) throw new Error(result.error?.message || "天气查询失败");

  return {
    city: result.data.city || city || "未知地区",
    weather: result.data.weather,
    temperature: result.data.temperature,
    humidity: result.data.humidity,
    winddirection: result.data.winddirection ?? result.data.windDirection,
    windpower: result.data.windpower ?? result.data.windPower,
  };
};
