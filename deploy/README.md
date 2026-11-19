# 部署到 example.com

## 拓扑

- 服务以 systemd 跑在**宿主机**上，绑定 docker bridge 网关地址 `172.19.0.1:8765`。
  该地址只在 `market_default` 网络内可达，不暴露在公网接口上（systemd 单元里
  `Environment=HOST=172.19.0.1`）。
- nginx 跑在容器 `market-web-1`（网络 `market_default`，网关 `172.19.0.1`）内，
  通过 `proxy_pass http://172.19.0.1:8765/` 反向代理对外暴露 `/sg/fortune/`。
- 这是照搬现有 `/hermes/` 的可用范例：它用 `proxy_pass http://172.19.0.1:8090/`
  访问宿主机服务。**不能写 `127.0.0.1`**：在 nginx 容器里 `127.0.0.1` 是容器自己的
  loopback，指向它会 502；宿主服务只绑 `127.0.0.1` 时容器也连不上。

## 前提

- 能 root 直连 example.com
- 宿主已有 Node 20 + npm（`/usr/local/bin/node`）
- market 的 nginx 跑在 docker 容器 `market-web-1` 里，宿主机
  `/root/market/deploy/nginx/conf.d/market.conf` 是 bind mount
- 宿主有 `python3`（用于幂等插入 nginx 片段）

## 步骤

```bash
# 0. 出发前确认 docker 网关地址就是 172.19.0.1（不是则下面所有 172.19.0.1 都要跟着改）
ssh root@example.com \
  "docker network inspect market_default -f '{{(index .IPAM.Config 0).Gateway}}'"
# 期望：172.19.0.1，否则中止并同步修改 service / nginx / README 里的地址

# 1. 打包上传（git archive 只含已提交源码，不含 .git / node_modules / PROGRESS.md）
git -C /Users/ws.qiu/orca/projects/qqsg-fortune archive --format=tar HEAD | gzip > /tmp/qqsg-fortune-src.tgz
ssh root@example.com 'mkdir -p /root/qqsg-fortune'
scp /tmp/qqsg-fortune-src.tgz root@example.com:/root/
ssh root@example.com 'tar xzf /root/qqsg-fortune-src.tgz -C /root/qqsg-fortune'

# 2. 装依赖（只装运行时）
ssh root@example.com 'cd /root/qqsg-fortune && npm install --omit=dev'

# 3. 装 systemd 单元并启动（单元内含 HOST=172.19.0.1 / PORT=8765 / TZ=Asia/Shanghai）
scp /Users/ws.qiu/orca/projects/qqsg-fortune/deploy/qqsg-fortune.service \
  root@example.com:/etc/systemd/system/qqsg-fortune.service
ssh root@example.com 'systemctl daemon-reload && \
  systemctl enable --now qqsg-fortune && \
  systemctl is-active qqsg-fortune'
# 期望 is-active 输出：active

# 4. 改 nginx（先备份 → 幂等插入 → 校验 → reload）
#    不能 cat >>：market.conf 末尾是 server 块的 '}'，追加到块外会导致 nginx -t 失败。
ssh root@example.com 'cp /root/market/deploy/nginx/conf.d/market.conf \
  /root/market/deploy/nginx/conf.d/market.conf.bak-before-fortune'
scp /Users/ws.qiu/orca/projects/qqsg-fortune/deploy/nginx-location.conf \
  root@example.com:/root/nginx-fortune.conf
ssh root@example.com 'python3 - <<"PY"
from pathlib import Path

conf = Path("/root/market/deploy/nginx/conf.d/market.conf")
snippet = Path("/root/nginx-fortune.conf").read_text()
text = conf.read_text()

if "location /sg/fortune/" in text:
    print("already present, skip")
else:
    idx = text.find("location /sg/")
    if idx < 0:
        raise SystemExit("marker location /sg/ not found; abort, no changes written")
    line_start = text.rfind("\n", 0, idx) + 1
    conf.write_text(text[:line_start] + snippet + text[line_start:])
    print("inserted before location /sg/")
PY'
ssh root@example.com 'docker exec market-web-1 nginx -t && \
  docker exec market-web-1 nginx -s reload'
```

片段里 `proxy_pass http://172.19.0.1:8765/;` 末尾的 `/` 不能删，否则上游会收到带
`/sg/fortune/` 前缀的路径而 404（nginx 用 `/` 替换掉匹配前缀，上游 server.js
只认 `/api/divine` 与 `/`）。

## 验证

```bash
# 端口绑定：必须看到 172.19.0.1:8765，若只有 127.0.0.1:8765 则容器连不上
ssh root@example.com 'ss -tlnp | grep 8765'

curl -s -X POST http://example.com/sg/fortune/api/divine \
  -H 'Content-Type: application/json' \
  -d '{"roleId":"123","method":"meihua","place":"qishan"}'
# 期望：{"time":"...","location":"岐山·...","chart":{...}}

curl -s -o /dev/null -w '%{http_code}\n' http://example.com/sg/fortune/
# 期望：200

curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' http://example.com/sg/fortune
# 期望：301 http://example.com/sg/fortune/（无尾斜杠自动补斜杠）
```

> 若 curl 返回 **502**：说明代理/绑定地址错了。先查 `ss -tlnp | grep 8765`，
> 确认输出是 `172.19.0.1:8765`；若不是，检查 systemd 单元的 `HOST=172.19.0.1`
> 是否已加载并 `systemctl restart qqsg-fortune`；再看 `nginx-location.conf` 里
> `proxy_pass` 是否指向 `172.19.0.1:8765` 而非 `127.0.0.1`。

## 回滚

```bash
ssh root@example.com 'cp /root/market/deploy/nginx/conf.d/market.conf.bak-before-fortune \
  /root/market/deploy/nginx/conf.d/market.conf && \
  docker exec market-web-1 nginx -t && docker exec market-web-1 nginx -s reload'
ssh root@example.com 'systemctl disable --now qqsg-fortune'
```
