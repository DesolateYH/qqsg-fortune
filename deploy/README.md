# 部署到 example.com

服务只监听 `127.0.0.1:8765`（不对外暴露），由同机 nginx 通过
`/sg/fortune/` 反向代理对外提供访问。systemd 负责拉起与守护进程。

## 前提

- 能 root 直连 example.com
- 宿主已有 Node 20 + npm（`/usr/local/bin/node`）
- market 的 nginx 跑在 docker 容器 `market-web-1` 里，宿主机
  `/root/market/deploy/nginx/conf.d/market.conf` 是 bind mount

## 步骤

```bash
# 1. 上传
ssh root@example.com 'mkdir -p /root/qqsg-fortune'
scp -r /Users/ws.qiu/orca/projects/qqsg-fortune/. \
  root@example.com:/root/qqsg-fortune/

# 2. 装依赖（只装运行时）
ssh root@example.com 'cd /root/qqsg-fortune && npm install --omit=dev'

# 3. 装 systemd 单元并启动
scp /Users/ws.qiu/orca/projects/qqsg-fortune/deploy/qqsg-fortune.service \
  root@example.com:/etc/systemd/system/qqsg-fortune.service
ssh root@example.com 'systemctl daemon-reload && \
  systemctl enable --now qqsg-fortune && \
  systemctl is-active qqsg-fortune'
# 期望 is-active 输出：active

# 4. 改 nginx（先备份、后校验、再 reload）
ssh root@example.com 'cp /root/market/deploy/nginx/conf.d/market.conf \
  /root/market/deploy/nginx/conf.d/market.conf.bak-before-fortune'
scp /Users/ws.qiu/orca/projects/qqsg-fortune/deploy/nginx-location.conf \
  root@example.com:/root/
ssh root@example.com 'cat /root/nginx-location.conf >> /root/market/deploy/nginx/conf.d/market.conf'
ssh root@example.com 'docker exec market-web-1 nginx -t && \
  docker exec market-web-1 nginx -s reload'
```

> 注意：`cat >>` 把片段追加到文件末尾，是否在 server 块内取决于 market.conf 的
> 结构。追加前先看文件末尾是不是用 `}` 收尾的 server 块——若是，则这两条
> `location`（含补斜杠的精确匹配那条）会被放到块外导致 `nginx -t` 失败，
> 必须手工把它们插到 `location /sg/` 之前的 server 块内。片段里
> `proxy_pass` 末尾的 `/` 不能删，否则上游会收到带 `/sg/fortune/` 前缀的路径而 404。

## 验证

```bash
curl -s -X POST http://example.com/sg/fortune/api/divine \
  -H 'Content-Type: application/json' \
  -d '{"roleId":"123","method":"meihua","place":"qishan"}'
# 期望：{"time":"...","location":"岐山·...","chart":{...}}

curl -s -o /dev/null -w '%{http_code}\n' http://example.com/sg/fortune/
# 期望：200

curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' http://example.com/sg/fortune
# 期望：301 http://example.com/sg/fortune/（无尾斜杠自动补斜杠）
```

## 回滚

```bash
ssh root@example.com 'cp /root/market/deploy/nginx/conf.d/market.conf.bak-before-fortune \
  /root/market/deploy/nginx/conf.d/market.conf && \
  docker exec market-web-1 nginx -t && docker exec market-web-1 nginx -s reload'
ssh root@example.com 'systemctl disable --now qqsg-fortune'
```
