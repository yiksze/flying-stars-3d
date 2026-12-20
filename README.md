<p align="center"><strong>YIKSZE　/　梁亦诗</strong>　　 03′00″　 · 　44 SHOTS　 · 　24 FPS</p>

![Three suns over the valley and the brass sundial in Flying Stars](docs/zenith.jpg)

# 飞星纪　Flying Stars

**三颗太阳同时升起时，日晷还能报时吗？** 第 22 镜里，三颗太阳悬在山谷上方。下一镜，镜头俯视地面的石板，可以沿着三道影子找到光源的位置。

*Can a sundial tell time under three suns?* Watch where the shadows fall in the overhead shot. The same instrument appears again a few seconds later, its metal arms buckling in the heat.

这部三分钟独立短片取材于刘慈欣的《三体》。这里收录短片里的模型、逐帧变形算法、着色器和片尾字形。我们用 Python、Blender 和 GLSL 制作画面，GPT-6.3 Astra 参与了代码编写。

An independent short inspired by Liu Cixin’s *The Three-Body Problem*. This collection includes geometry, a frame-by-frame model of heat deformation, shaders and the end title outline. We used Python, Blender and GLSL with help from GPT-6.3 Astra.

**[下载模型与源码 / Download ZIP](https://github.com/yiksze/flying-stars-3d/archive/refs/heads/main.zip)**　·　[建模 / Models](tools)　·　[GLSL](shaders)　·　[片尾字形 / Lettering](docs/eclipse.svg)

**[44 镜完整复现提示词 / Shot-by-shot reconstruction prompt](PROMPT.md)**　·　含时间码、镜头调度、声画同步和交片检查。

## 先打开日晷　/　Start with the sundial

解压整个项目，在根目录运行下方命令，再从 Blender 的 glTF 2.0 导入菜单中打开 `Sundial.glb`。只需要带 lzma 的 Python 3，脚本会合并两段数据并自动核对文件。

Extract the whole archive. From its root, run the command below, then import `Sundial.glb` into Blender as glTF 2.0. The script joins and verifies the two parts using only the Python standard library.

```sh
python sample.py
```

<table>
<tr><td width="50%"><img src="docs/sundial.jpg" alt="Shadows on the sundial platform"></td><td width="50%"><img src="docs/tides.jpg" alt="The tide gauge above the water"></td></tr>
<tr><td>日晷与石板　/　Sundial & paving</td><td>观测仪　/　Tide gauge</td></tr>
<tr><td><img src="docs/shutter.jpg" alt="Segmented hatch"></td><td><img src="docs/fault.jpg" alt="Survey markers on a fault"></td></tr>
<tr><td>舱门　/　Hatch</td><td>断层标尺　/　Fault markers</td></tr>
</table>

## 重新建模　/　Build the models

模型按需生成。推荐使用 64 位 Python 3.13，先安装依赖。为避免覆盖已有文件，下方把结果写入新的 `build` 目录。月面模型有约 420 万个三角面，可单独运行。

Use a 64-bit Python 3.13 environment. Each script runs independently. Start in a fresh output directory because the exporters protect existing GLBs. The Moon is the largest mesh at about 4.2 million triangles.

```sh
python -m pip install -r requirements.txt
mkdir build
cd build
python ../tools/sundial.py
python ../tools/heat.py 45
python ../tools/gauge.py
python ../tools/hatch.py
python ../tools/fault.py
python ../tools/moon.py
```

| 资产 / Asset | 文件 / File | 三角面 / Triangles |
| --- | --- | ---: |
| 日晷 / Sundial | [Sundial.glb](tools/sundial.py) | 256,816 |
| 石板 / Pavement | [Pavement.glb](tools/sundial.py) | 1,346,184 |
| 受热弯曲的金属臂 / Heated assembly | [Heat-45.glb](tools/heat.py) | 379,336 |
| 观测仪 / Tide gauge | [TideGauge.glb](tools/gauge.py) | 624,304 |
| 舱门 / Hatch | [Hatch.glb](tools/hatch.py) | 1,361,376 |
| 断层标尺 / West & east markers | [FaultWest.glb · FaultEast.glb](tools/fault.py) | 187,100 × 2 |
| 巨月 / Moon | [Moon.glb · Relief.npy](tools/moon.py) | 4,194,304 |

**第 25 镜实验**　把 `45` 换成 `0` 和 `77`，对比金属臂的弧度和两侧拉索的变化。每个文件对应一帧静态网格。源模型使用 Z 轴向上，导出时转换成 glTF 的 Y 轴向上。

**Try shot 25**　Change `45` to `0` and `77` to compare the curvature of the arms and the tension cables. Each GLB is a static pose. The exporter converts the source geometry from Z-up to Y-up.

![Moon above the remains of the pendulum](docs/ruins.jpg)

## 画面与范围　/　Rendering notes

- [着色器组合表和编译测试](shaders/check.py) 覆盖 8 组 OpenGL 4.3 程序。在项目根目录安装 `moderngl` 后运行 `python shaders/check.py`。运行测试需要支持 OpenGL 4.3 的环境。渲染还需要宿主程序提供相机、时间、纹理等输入。
- [The shader check](shaders/check.py) shows how the eight GLSL programs share source files. Install `moderngl`, then run `python shaders/check.py` on a system with OpenGL 4.3. The test compiles and links the programs. A renderer must supply camera, timing and texture inputs.
- 这批文件保留建模几何，GLB 仅用基础材质标出零件。成片的布光、完整场景、音轨、渲染缓存和第三方素材未随附。片中巨月属于虚构场景。
- GLBs use simple display materials to distinguish parts. This selection omits the full lighting setups, scenes, soundtrack, render caches and third-party assets. The moon is fictional.

独立创作，与原著及影视改编的权利方无隶属关系。项目尚未指定再分发许可。

Independent fan project, unaffiliated with the rights holders of the novel or its adaptations. No redistribution license has been specified.
