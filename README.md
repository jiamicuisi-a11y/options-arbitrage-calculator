# 期权无风险套利计算器

一个纯前端静态网页工具，用来快速估算期权套利机会是否足够覆盖真实成本。

## 功能

- 深度实值 Call 折价套利：估算折价、融券成本、手续费后的单张净利润。
- 转换 / 反转套利：基于 Put-Call Parity 判断 `C - P` 是否偏离理论值。
- Box 箱体套利：估算 Long Box 的理论现值、净偏离和粗略年化。

## 适用市场

- A股 50ETF / 300ETF 期权
- 美股 SPX / XSP 等欧式期权
- 商品或股指期货期权

美式期权需要额外考虑提前行权、分红和券商保证金规则。本工具只做研究和估算，不构成投资建议。

## 本地运行

直接打开 `index.html` 即可。

也可以用本地静态服务器：

```bash
python3 -m http.server 4173
```

然后访问：

```text
http://127.0.0.1:4173
```

## 上传 GitHub

```bash
git init
git add .
git commit -m "init options arbitrage calculator"
gh repo create options-arbitrage-calculator --public --source=. --remote=origin --push
```

## GitHub Pages 发布

仓库创建后，在 GitHub 网页里：

1. 打开 `Settings`。
2. 进入 `Pages`。
3. `Build and deployment` 选择 `Deploy from a branch`。
4. Branch 选择 `main`，目录选择 `/root`。
5. 保存后等待 GitHub 生成访问链接。

## 免责声明

理论套利不等于真实无风险。实际执行会受到手续费、滑点、融券成本、保证金、流动性、提前行权、分红和券商风控影响。
