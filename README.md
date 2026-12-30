# PulseGuard

[中文网站](https://xueliu0418.github.io/pulseguard/?lang=zh) · [English site](https://xueliu0418.github.io/pulseguard/?lang=en) · [研究导览](https://xueliu0418.github.io/pulseguard/?lang=zh#tour) · [Study walkthrough](https://xueliu0418.github.io/pulseguard/?lang=en#tour)

PulseGuard 用于探索入口波形、瘤颈划分和数值设置如何影响颅内动脉瘤射流。它提供交互式流场、点云预测、NIfTI 影像复核、证据检索和双语研究报告。仅供研究与教学。不可用于临床诊疗或预测个人风险。

PulseGuard lets researchers examine how inflow, ostium definition and numerical choices affect intracranial aneurysm jet estimates. Explore vector fields, run point-cloud models, review NIfTI images and export reproducible reports. For research and education only. Do not use for clinical care or individual risk prediction.

| 模块 · Workspace | 中文 | English |
| --- | --- | --- |
| 射流与入口 · Jets and inflows | [同步对照](https://xueliu0418.github.io/pulseguard/?lang=zh#flow?compare=023&frame=5) | [Compare](https://xueliu0418.github.io/pulseguard/?lang=en#flow?compare=023&frame=5) |
| 原始影像与分割 · Image and mask | [复核](https://xueliu0418.github.io/pulseguard/?lang=zh#image) | [Review](https://xueliu0418.github.io/pulseguard/?lang=en#image) |
| 构网与求解 · Mesh and solve | [设置](https://xueliu0418.github.io/pulseguard/?lang=zh#mesh) | [Configure](https://xueliu0418.github.io/pulseguard/?lang=en#mesh) |
| 自定入口 · Custom inflow | [预测](https://xueliu0418.github.io/pulseguard/?lang=zh#fold) | [Predict](https://xueliu0418.github.io/pulseguard/?lang=en#fold) |
| 合成几何 · Synthetic anatomy | [运行模型](https://xueliu0418.github.io/pulseguard/?lang=zh#aneug) | [Run models](https://xueliu0418.github.io/pulseguard/?lang=en#aneug) |
| 实测对照 · Measurements | [在体](https://xueliu0418.github.io/pulseguard/?lang=zh#paired) / [实体](https://xueliu0418.github.io/pulseguard/?lang=zh#ptv) | [In vivo](https://xueliu0418.github.io/pulseguard/?lang=en#paired) / [Physical](https://xueliu0418.github.io/pulseguard/?lang=en#ptv) |
| 数据与依据 · Data and methods | [查来源](https://xueliu0418.github.io/pulseguard/?lang=zh#rules?view=access) | [Trace sources](https://xueliu0418.github.io/pulseguard/?lang=en#rules?view=access) |

## 使用范围 · Scope

- 不需要注册。请使用现代浏览器，仅读取有权使用的去标识研究数据。问题、影像和导出文件在浏览器本地处理。打开网站仍会向 GitHub Pages 请求程序和公开数据。请勿将患者信息发到仓库、议题或公开链接。
- 九例大脑中动脉模型比较的是数值解，波形供者未与解剖配对。两例在体 MRI 对照使用同一次扫描中留出的瘤腔位置，分别位于基底动脉尖和颈内动脉。相应的实体模型来自同两例几何。独立大脑中动脉复扫验证仍待完成。
- 主界面按需获取数据。可选本机语言模型首次使用时约需下载 429 MB。新的 COMSOL 求解需要使用者本机的软件和许可。工具与相关数据格式均可在网页内下载。请保留医疗数据的本地副本。
- Open in a current browser without an account. Use only authorized, de-identified material. The browser processes notes, images and exports locally. GitHub Pages serves application files and public datasets. Keep patient information out of URLs, issues and source control.
- Nine MCA geometries have numerical comparisons with unpaired waveforms. Two anatomies with in vivo measurements use different regions of a single scan per case. These basilar tip and internal carotid anatomies also underpin the matched physical replicas. Independent repeat-scan validation in MCA aneurysms remains open.
- Files load on demand. Optional language processing downloads about 429 MB of model weights on first use. New COMSOL solves require a licensed installation. The interface links to the local tools, input formats and import controls.

## 运行环境 · Offline edition

[在线自检](https://xueliu0418.github.io/pulseguard/?lang=zh#workspace) · [Workspace](https://xueliu0418.github.io/pulseguard/?lang=en#workspace) · [完整离线版 / Full ZIP](https://github.com/XueLiu0418/pulseguard/releases/latest/download/PulseGuard_Offline.zip) · [SHA-256](https://github.com/XueLiu0418/pulseguard/releases/latest/download/SHA256SUMS.txt)

- Ctrl K 打开全部工具。可试用[第 5 帧的节点 3511](https://xueliu0418.github.io/pulseguard/?lang=zh#mesh?example=023&frame=5&cut=distance&node=3511)或[二次单元实例](https://xueliu0418.github.io/pulseguard/?lang=zh#mesh?example=025)。影像复核、模型预测、在体及体模对照、报告导出可以打开即用。新建网格需要本机依赖。新仿真另需已授权的 COMSOL 6.2。
- Windows 64 位、Python 3.12。解压完整包后运行 Verify.cmd 检查文件，Preview_CN.cmd 启动。只需连接现有网页时，下载[小型配套工具](data/PulseGuard_LocalTools.zip)，先运行 Setup.cmd 安装构网依赖，再用 Connect_CN.cmd。保留两个页面并在本机窗口确认。也可通过文件交换任务。
- Press Ctrl K for All tools or try [a vertex in frame 5](https://xueliu0418.github.io/pulseguard/?lang=en#mesh?example=023&frame=5&cut=distance&node=3511) and [a quadratic example](https://xueliu0418.github.io/pulseguard/?lang=en#mesh?example=025). Review images, run predictions, inspect measurements and export reports directly. New meshes use local packages. New simulations also require a licensed COMSOL 6.2 installation.
- On 64-bit Windows with Python 3.12, extract the full edition, verify with Verify.cmd and open Preview_EN.cmd. To pair an existing page, get the [small companion](data/PulseGuard_LocalTools.zip) and run Setup.cmd, then Connect_EN.cmd. Confirm on the local page and keep both tabs open. File exchange also works.

## 发布与复核 · Serving and verification

This repository contains the static release. From the parent directory, serve the pulseguard folder with `python -m http.server 8010 --bind 127.0.0.1` and open `http://127.0.0.1:8010/pulseguard/`. Use the standalone local runner for a licensed solver. Opening the HTML as a file cannot load JavaScript modules. The website verifies both compressed and decoded bytes for losslessly packed resources. See [packed_files.js](packed_files.js) for original lengths and SHA-256 values.

本仓库提供可部署的静态文件。请通过 HTTPS 或本机 HTTP 服务访问。打包文件按原始字节数和 SHA-256 双重校验。浏览器内核对照、点云推理和选取测点无需远程计算账户。

## 来源与许可 · Credits

See [the source inventory](data/source_access.json) and [the bilingual source review](https://xueliu0418.github.io/pulseguard/?lang=en#rules) for study design, versions, modifications and limitations. Reuse of each source is subject to its terms.

- de Nys et al. [TOF](https://doi.org/10.18112/openneuro.ds005096.v1.0.3) and Guo et al. [flow MRI](https://doi.org/10.18112/openneuro.ds006212.v1.0.3). Crops, labels and upstream waveforms.
- Brindise et al. and Zhang et al. [PURR](https://doi.org/10.4231/FB9P-5991). Registered in vivo flow and physical particle velocimetry. Amili et al. [DRUM](https://doi.org/10.13020/D6WX0S) and Pravdivtseva et al. [Zenodo](https://doi.org/10.5281/zenodo.17183575) supply additional physical measurements.
- Song et al. [CMHA](https://doi.org/10.6084/m9.figshare.26965450.v1). Surface sampling and derived geometry comparisons, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Ding et al. [AneuG-Flow](https://huggingface.co/datasets/whding123/AneuG-Flow). Resampled waveforms, subsampled fields, coordinate changes and derived synthetic comparisons retain [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). [Details](data/aneug/protocol.txt).
- [IXI002, EPSRC GR/S21533/02](https://brain-development.org/ixi-dataset/). Projections, crops and sampled points retain [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [Qwen2.5-0.5B-Instruct GGUF](lib/qwen/index.json) split for transfer, [Apache 2.0](lib/qwen/LICENSE.txt). [wllama](lib/wllama-license.txt) and [Lucide](lib/lucide-license.txt) retain their licences.
