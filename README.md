# qqsg-fortune · QQ三国开包算命服务

根据角色 ID、出生年份、术数和所占之事，算出一个「开包时间与方位」，纯前端单页 +
极简 HTTP 服务，无数据库。术数包含梅花易数与奇门遁甲，依赖 `lunar-javascript` 做历法换算。

## 接口

线上经 nginx 走 `/sg/fortune/` 前缀；本地直连则去掉该前缀。

| 方法 | 路径（线上） | 路径（本地） | 说明 |
| --- | --- | --- | --- |
| GET | `/sg/fortune/` | `/` | 算命页面 |
| POST | `/sg/fortune/api/divine` | `/api/divine` | 起卦/起局 |

POST 请求体为 JSON：

```json
{ "roleId": "123", "birthYear": 1990, "method": "meihua", "place": "qishan" }
```

- `roleId`：角色 ID，非空、最长 64 字符
- `birthYear`：出生年份（年命），整数，1900 到今年之间
  - 梅花：出生年支数并入起卦取数
  - 奇门：出生年干遁入六仪后算「年命落宫」，作为独立解读
- `method`：`meihua`（梅花易数）或 `qimen`（奇门遁甲）
- `place`：`qishan`（岐山）、`tianshu`（天书）、`yunmeng`（云梦）、`hefei`（合肥）

成功响应：

```json
{
  "castAt": "2026-11-19 19:30",
  "lunar": "丙午年 农历10月11日 戌时",
  "time": "2026-11-20 19:50",
  "location": "正西",
  "place": "岐山",
  "method": "meihua",
  "birth": { "year": 1990, "ganZhi": "庚午" },
  "chart": { "...": "起卦/起局明细" },
  "reading": { "...": "卦象/格局解读" }
}
```

> 服务强制要求 `TZ=Asia/Shanghai`（UTC+8），否则接口返回错误。

## 本地开发

需要 Node 20 + npm。

```bash
npm install       # 安装依赖
npm test          # 运行全部单元测试（node --test）
npm start         # 启动服务，监听 127.0.0.1:8765
```

启动后浏览器打开 <http://127.0.0.1:8765/>。

## 部署

线上部署到 `example.com`，systemd 守护 + nginx 反向代理。与本地不同，线上
服务绑定 docker 网关 `172.19.0.1:8765`（由 systemd 的 `HOST` 指定），nginx 容器
经该网关代理；本地开发仍走默认的 `127.0.0.1`。完整步骤、验证与回滚见
[`deploy/README.md`](deploy/README.md)。
