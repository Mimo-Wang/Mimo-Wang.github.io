---
title: 从欧拉公式说起
description: 把指数、旋转与三角函数放在同一个式子里。
date: 2026-11-18
updated: 2026-11-20
subject: math
tags:
  - 复分析
  - 欧拉公式
---

> **定理（欧拉公式）** 对任意实数 $\theta$，有 $e^{i\theta}=\cos\theta+i\sin\theta$。

这个式子把指数函数、圆周运动与三角函数放在了一起。理解它的一种方式，是把 $e^{i\theta}$ 看成复平面上单位圆的一个点：$\theta$ 是角度，$(\cos\theta,\sin\theta)$ 是坐标。

$$
e^{i\theta}=\cos\theta+i\sin\theta.
$$

当 $\theta=\pi$ 时，$\cos\pi=-1$，$\sin\pi=0$，于是

$$
e^{i\pi}+1=0.
$$

> **证明思路** 把 $e^{i\theta}$、$\cos\theta$、$\sin\theta$ 分别展开为幂级数，再比较实部与虚部：
>
> $$
> e^{i\theta}=\sum_{n=0}^{\infty}\frac{(i\theta)^n}{n!},\qquad
> \cos\theta=\sum_{n=0}^{\infty}\frac{(-1)^n\theta^{2n}}{(2n)!},\qquad
> \sin\theta=\sum_{n=0}^{\infty}\frac{(-1)^n\theta^{2n+1}}{(2n+1)!}.
> $$

这个等式常被称为“最美公式”，但美感并不是重点。重点是：**乘法中的旋转，可以用加法中的角度来描述**。这也是复分析里许多结论的起点。
