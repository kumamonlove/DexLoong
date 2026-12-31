# DexLoong

## 更新结果

只编辑 dexloong.csv，保留表头和任务名。每行一个任务，四种条件依次为 None、Equi、Inv、Full。sr 是成功率，lscr 是阶段完成率，填写 0 到 100 的数字，不加百分号。efficiency 填效率原值，例如 1。每行的 pending 表示预填数值，仅在填好实测数据后改成 measured。只有所选任务全部标记为 measured 时，才显示对应结果并参与排名。页面等权平均各条件及任务，综合分为 0.45 × SR + 0.45 × LSCR + 10 × 平均效率。

其他方法固定在 bench2dex.json，来自 https://bench2dex.github.io/Bench2Dex-Leaderboard/ ，不自动同步。用 python3 -m http.server 8176 --bind 127.0.0.1 预览。

顶部排名按固定快照中有综合分的方法与 DexLoong 一起计算，未计入缺少综合分的条目。所有任务实测完成前，页面保留 Ours 行，名次、分数和成功率用横线占位。站内排名不代表官方名次。第四张卡片的横线表示数据待确认。

排行榜默认按综合分降序排列，不同方法类型共用一张总榜。选择任务或条件后可按成功率或阶段完成率排名。类别筛选只隐藏其他方法，保留当前指标下的总榜名次。同分并列，缺失值放在榜尾且不计名次。

## 机构标识

- [国地共建人形机器人创新中心](https://www.worldrobotconference.com/list_339/395.html) · [大会展商页原图](https://www.worldrobotconference.com/profile/robot/download/2026/07/23/20260723142520000886_20260723142520A610.png)
- [南洋理工大学](https://www.ntu.edu.sg/) · [官网原图](https://www.ntu.edu.sg/ResourcePackages/NTU/assets/images/NTU_Logo.png)
- [南京大学](https://www.nju.edu.cn/en/) · [官网原图](https://www.nju.edu.cn/en/images/logo.png)

## 视频

将 H.264 MP4 放在 videos/，保留编号前导零。文件名按任务编号和环境命名，如 03_none.mp4、03_equi.mp4、03_inv.mp4、03_full.mp4。默认展示 None 环境。下列不带环境后缀的文件名仅作为 None 的备选。缺失的环境显示占位，不会播放其他环境的视频。
- videos/03.mp4  Wine Glass Plate Balance
- videos/06.mp4  Fruit Bowl Loading
- videos/07.mp4  Citrus Plate Loading
- videos/08.mp4  Frypan Stand & Pour
- videos/09.mp4  Cleaner Box Loading
- videos/12.mp4  Screwdriver Box & Hammer
- videos/21.mp4  Condiment Box Loading
- videos/22.mp4  Tool Box Loading
- videos/24.mp4  Stationery Category Sorting
- videos/26.mp4  Canned Food Tray Arrangement
- videos/27.mp4  Ball Box Loading
- videos/32.mp4  Baking Tray Prep
- videos/34.mp4  Fridge Wine Interhand Pour
- videos/42.mp4  Trash Disposal
- videos/43.mp4  Fridge Fruit Shelf Sorting
- videos/44.mp4  Microwave Bowl Loading
- videos/51.mp4  Toilet Lid Cleaner Pour
- videos/60.mp4  Breadbasket Fast-Food Loading
- videos/61.mp4  Medicine Shoebox Pack
- videos/62.mp4  Shoebox Accessory Pack
- videos/64.mp4  Sports Ball Cup Sort
- videos/67.mp4  Faucet Cup Water Fill
- videos/73.mp4  Jigsaw Puzzle Assembly
- videos/76.mp4  Soup Serving
- videos/79.mp4  Bimanual Piano Melody
- videos/80.mp4  Gaming Desk Setup
