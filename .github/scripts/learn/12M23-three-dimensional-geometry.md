cover: l6a
about:
In this chapter every point has three coordinates, and almost every question is about lines and planes in space.
You do not need new geometry. You need vectors: the dot product gives angles and right angles, and the cross product gives a direction at right angles to two others.
JEE Main asks this chapter in almost every paper, often two or three questions, and since 2024 none of them needs the equation of a plane. JEE Advanced asks lines and planes.
end
need:
- Vectors: dot product, cross product, scalar triple product, and the length of a vector
- Section formula and distance formula of the plane (chapter Straight Lines)
- Determinants of order 3
- Solving two or three linear equations
end
part: 1-2 | Points and directions | Distance, section formula, direction cosines and angles. Every later lecture uses them.
part: 3-8 | Lines | The most important part for JEE Main: equation, meeting lines, shortest distance, foot and image, area. One idea is used all the time: the general point of a line.
part: 9-13 | Planes | Only for JEE Advanced now: equation, distance, foot and image, family of planes, line and plane.
part: 14-14 | Solids | Tetrahedron, cube and sphere. Here lines and planes come together.

# 1 | Distance and Section Formula
> Read the coordinates of a point in space and its distances from the planes and the axes.
> Use the distance formula, also for a point that is equally far from others.
> Divide a segment in a given ratio and find the ratio.
> Use the centroid and the angle bisector in a triangle.

start: How does a drone find its place?
On a map two numbers are enough. A drone also needs its height. So three numbers fix its place: how far east, how far north, how high. With three numbers for each of two drones we can find the distance between them.
end

## Coordinates in space
Take three lines \(OX,OY,OZ\) through one point \(O\), each at right angles to the other two. They are the coordinate axes. Two axes together give a coordinate plane: the \(xy\)-plane, the \(yz\)-plane and the \(zx\)-plane.

A point \(P(x,y,z)\) is reached from \(O\) in three steps: \(x\) along the \(x\)-axis, \(y\) parallel to the \(y\)-axis, \(z\) parallel to the \(z\)-axis.

The three coordinate planes cut the space into 8 parts, the **octants**. In the first octant all three coordinates are positive.

- A point of the \(xy\)-plane has \(z=0\). A point of the \(x\)-axis has \(y=z=0\).
- The foot of the perpendicular from \((x,y,z)\) to the \(xy\)-plane is \((x,y,0)\). The image in the \(xy\)-plane is \((x,y,-z)\).
- The foot of the perpendicular to the \(x\)-axis is \((x,0,0)\). The image in the \(x\)-axis is \((x,-y,-z)\).

thm: Distances of \(P(x,y,z)\) from the planes and the axes
- From the \(xy\)-, \(yz\)- and \(zx\)-planes: \(|z|\), \(|x|\) and \(|y|\).
- From the \(x\)-, \(y\)- and \(z\)-axes: \(\sqrt{y^2+z^2}\), \(\sqrt{z^2+x^2}\) and \(\sqrt{x^2+y^2}\).
end

proof: the six distances
fig: l1a | The point \(P(3,4,5)\)
The foot of the perpendicular from \(P(x,y,z)\) to the \(xy\)-plane is \((x,y,0)\). So the distance is the length of the last step, \(|z|\). The other two planes work in the same way.
The foot of the perpendicular to the \(x\)-axis is \(A(x,0,0)\).
From \(A\) go \(|y|\) parallel to the \(y\)-axis and then \(|z|\) parallel to the \(z\)-axis to reach \(P\). These two steps are perpendicular.
By Pythagoras \(AP=\sqrt{y^2+z^2}\). In the same way for the other axes.
end

note: A common mistake
The distance from the \(x\)-axis is not \(|x|\). The number \(|x|\) is the distance from the \(yz\)-plane. For the distance from an axis leave out the coordinate of that axis.
end

## The distance formula

In a plane we used one right triangle. In space we need two of them, one after the other.

thm: Distance between two points
\[PQ=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2}\]
The distance of \((x,y,z)\) from the origin is \(\sqrt{x^2+y^2+z^2}\).
end

proof: the distance formula
\(P\) and \(Q\) are opposite corners of a box whose edges are parallel to the axes. The edges are \(|x_2-x_1|\), \(|y_2-y_1|\), \(|z_2-z_1|\).
The diagonal \(d_1\) of the base: \(d_1^2=(x_2-x_1)^2+(y_2-y_1)^2\).
The height of the box is perpendicular to the base, so \(d_1\), the height and \(PQ\) form a right triangle: \(PQ^2=d_1^2+(z_2-z_1)^2\).
Put in \(d_1^2\) and take the positive root.
end

When a point is equally far from two others, write the **squares** of the distances. The terms \(x^2,y^2,z^2\) cancel and only a linear equation is left.

exq: JM20250128101 | A point equally far from three points

exq: JA202400001TG041 | Differences of squares of distances

## The section formula

Let \(R\) divide the segment from \(P(x_1,y_1,z_1)\) to \(Q(x_2,y_2,z_2)\) in the ratio \(m:n\).

thm: Section formula
- Internal division: \(R=\left(\dfrac{mx_2+nx_1}{m+n},\dfrac{my_2+ny_1}{m+n},\dfrac{mz_2+nz_1}{m+n}\right)\).
- External division: put \(-n\) in place of \(n\).
- Midpoint: \(\left(\dfrac{x_1+x_2}2,\dfrac{y_1+y_2}2,\dfrac{z_1+z_2}2\right)\).
end

proof: the position vector of \(R\)
fig: l1b | \(R\) divides \(PQ\) in the ratio \(m:n\)
Let \(\vec p,\vec q,\vec r\) be the position vectors of \(P,Q,R\). \(PR:RQ=m:n\) means \(n\,\overrightarrow{PR}=m\,\overrightarrow{RQ}\).
So \(n(\vec r-\vec p)=m(\vec q-\vec r)\), that is, \((m+n)\vec r=m\vec q+n\vec p\).
\(\vec r=\dfrac{m\vec q+n\vec p}{m+n}\). Write this for each of the three coordinates.
Notice: \(m\) belongs to the side of \(P\), but it multiplies the coordinates of \(Q\).
For external division \(\overrightarrow{RQ}\) has the opposite direction, so \(n\) changes its sign. For \(m=n\) we get the midpoint.
end

If the ratio is not known, call it \(\lambda:1\). One coordinate of \(R\) is enough to find \(\lambda\). A positive \(\lambda\) means internal division, a negative one external division.

exq: JM201904082P54 | One coordinate gives the ratio

exn: AL-12M23-DY1-5 | The ratio in which a plane divides a segment

trick: Ratio in which a coordinate plane divides \(PQ\)
The \(xy\)-plane divides \(PQ\) in the ratio \(-z_1:z_2\). For the \(yz\)-plane take \(-x_1:x_2\), for the \(zx\)-plane \(-y_1:y_2\). If the two numbers have opposite signs, the points are on different sides of the plane and the division is internal.
end

exn: AL-12M23-DY1-4 | Points that trisect a segment

## Triangles in space
Let \(A,B,C\) have the position vectors \(\vec a,\vec b,\vec c\).

thm: Centroid and angle bisector
- The centroid is \(G=\dfrac{\vec a+\vec b+\vec c}3\): the mean of the three corners.
- The internal bisector of the angle \(A\) meets \(BC\) in \(D\) with \(BD:DC=AB:AC\).
- Four points \(A,B,C,D\) in this order are the corners of a parallelogram when \(\vec a+\vec c=\vec b+\vec d\).
end

proof: the three facts
fig: l1c | The bisector of the angle at \(O\)
**Centroid.** The midpoint of \(BC\) is \(\dfrac{\vec b+\vec c}2\). The point that divides the median in the ratio \(2:1\) is \(\dfrac{2\cdot\frac{\vec b+\vec c}2+\vec a}{3}=\dfrac{\vec a+\vec b+\vec c}3\). It is the same for all three medians.
**Bisector.** Let \(AD\) bisect the angle \(A\). The triangles \(ABD\) and \(ACD\) have the same height from \(A\), so their areas are in the ratio \(BD:DC\).
The areas are also \(\frac12AB\cdot AD\sin\frac A2\) and \(\frac12AC\cdot AD\sin\frac A2\), in the ratio \(AB:AC\). So \(BD:DC=AB:AC\).
**Parallelogram.** \(\overrightarrow{AB}=\overrightarrow{DC}\) means \(\vec b-\vec a=\vec c-\vec d\), that is, \(\vec a+\vec c=\vec b+\vec d\).
end

So for a bisector first find the two lengths, then use the section formula.

exq: JM20240129180 | Length of an angle bisector

note: Three points in one line
\(A,B,C\) are collinear when \(\overrightarrow{AB}\) and \(\overrightarrow{AC}\) are parallel, that is, when their components are proportional.
end

sum:
- Distance from the \(xy\)-plane \(|z|\); from the \(z\)-axis \(\sqrt{x^2+y^2}\).
- \(PQ^2=(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2\).
- Ratio \(m:n\): \(\dfrac{m\vec q+n\vec p}{m+n}\). Unknown ratio: \(\lambda:1\).
- Centroid = mean of the corners. Bisector: \(BD:DC=AB:AC\).
end

pyq: JM20240201275 JM20220630160

try:
Find the distance of \((3,-4,12)\) from the \(z\)-axis. || 5
Find the distance between \((1,2,3)\) and \((3,5,9)\). || 7
In which ratio does the \(zx\)-plane divide the segment from \((1,-2,3)\) to \((4,6,5)\)? || \(1:3\)
Find the centroid of the triangle with the corners \((1,2,3)\), \((4,0,-1)\), \((1,4,7)\). || \((2,2,3)\)
Three corners of a parallelogram \(ABCD\) are \(A(1,2,3)\), \(B(-1,0,4)\), \(C(2,5,1)\). Find \(D\). || \((4,7,0)\)
end

own:
L2 | Find the point of the \(x\)-axis that is equally far from \((3,1,2)\) and \((1,4,5)\). || \((-7,0,0)\)
L2 | The points \((1,2,3)\), \((3,\lambda,7)\) and \((4,8,\mu)\) are collinear. Find \(\lambda+\mu\). || 15
L2 | Find the ratio in which the plane \(z=4\) divides the segment from \((2,1,1)\) to \((5,7,6)\), internally. || \(3:2\)
L2 | The corners of a triangle are \(A(0,0,0)\), \(B(2,2,1)\) and \(C(6,2,3)\). The internal bisector of the angle \(A\) meets \(BC\) in \(D\). Find the \(x\)-coordinate of \(D\). || \(\frac{16}5\)
L2 | The midpoints of the sides of a triangle are \((1,2,3)\), \((3,0,1)\) and \((2,4,-1)\). Find the corner opposite to the midpoint \((1,2,3)\). || \((4,2,-3)\)
L3 | \(A\) is \((1,1,1)\) and \(B\) is \((4,1,5)\). A point \(P\) moves so that \(PA^2+PB^2=25\). Find the distance of \(P\) from the midpoint of \(AB\), which is always the same. || \(\frac52\)
end

npown:
L1 | Find the distance of the point \((-6,8,3)\) from the \(z\)-axis. || 10
L1 | Find the image of \((2,-3,5)\) in the \(yz\)-plane. || \((-2,-3,5)\)
L1 | Find the image of \((2,-3,5)\) in the \(y\)-axis. || \((-2,-3,-5)\)
L2 | Find the ratio in which the point \((4,5,-1)\) divides the segment from \((2,1,3)\) to \((7,11,-7)\). || \(2:3\)
L2 | The centroid of a triangle is the origin. Two corners are \((3,-1,4)\) and \((-5,2,1)\). Find the third corner. || \((2,-1,-5)\)
L2 | How many points on the \(z\)-axis are at the distance 7 from \((2,3,1)\)? || 2
L2 | Find the length of the median through \(A\) of the triangle \(A(1,0,2)\), \(B(3,4,-1)\), \(C(5,4,9)\). || \(\sqrt{29}\)
L3 | The sum of the squares of the distances of a point \(P\) from the three axes is 50. Find the distance of \(P\) from the origin. || 5
L1 | Find the distance between \((2,-1,3)\) and \((4,2,9)\). || 7
L1 | Find the foot of the perpendicular from \((5,-2,7)\) to the \(zx\)-plane. || \((5,0,7)\)
L2 | Find the point that divides the segment from \((1,-2,3)\) to \((4,7,-3)\) in the ratio \(1:2\). || \((2,1,1)\)
L2 | Find the values of \(k\) for which the distance between \((k,1,2)\) and \((3,-1,1)\) is 3. || 1 and 5
L2 | Find the point of the \(y\)-axis that is equally far from \((1,2,3)\) and \((3,4,-1)\). || \((0,3,0)\)
L2 | The box with the opposite corners \((0,0,0)\) and \((a,2a,2a)\) has a diagonal of length 12. Find \(a>0\). || 4
L3 | The sides of a triangle have the midpoints \((0,1,1)\), \((1,0,1)\) and \((1,1,0)\). Find its perimeter. || \(6\sqrt2\)
end

# 3 | Direction Cosines and Angle Between Lines
> Know what direction cosines and direction ratios are, and change one into the other.
> Find the angle between two lines and test for right angles.
> Find a direction at right angles to two given ones.
> Work with direction cosines that are given by two equations.

start: Point at a star
Stretch your arm towards a star. How can you tell a friend the direction in numbers? Give the three angles that your arm makes with three perpendicular lines. But be careful: you cannot choose all three angles freely.
end

## Direction cosines
Let a line make the angles \(\alpha,\beta,\gamma\) with the positive directions of the \(x\)-, \(y\)- and \(z\)-axis. A line that does not pass through the origin is first moved parallel to itself.

def: Direction cosines
The numbers \(l=\cos\alpha,\ m=\cos\beta,\ n=\cos\gamma\) are the **direction cosines** of the line. A line has two directions, so \(-l,-m,-n\) are also direction cosines of it.
end

fig: l3a | The three angles of a direction

thm: The basic relation
\[l^2+m^2+n^2=1,\qquad \cos^2\alpha+\cos^2\beta+\cos^2\gamma=1,\qquad \sin^2\alpha+\sin^2\beta+\sin^2\gamma=2.\]
So \(l\hat i+m\hat j+n\hat k\) is the unit vector along the line.
end

proof: \(l^2+m^2+n^2=1\)
Take the point \(P\) of the line through \(O\) with \(OP=1\). The projection of \(OP\) on the \(x\)-axis is \(1\cdot\cos\alpha\). So \(P\) is \((\cos\alpha,\cos\beta,\cos\gamma)\).
\(OP^2=1\) gives \(\cos^2\alpha+\cos^2\beta+\cos^2\gamma=1\).
Put \(\cos^2=1-\sin^2\): \(3-(\sin^2\alpha+\sin^2\beta+\sin^2\gamma)=1\). So the sum of the squares of the sines is 2.
end

The three angles are not free. For example, no line makes \(30^\circ\) with two axes, because \(\frac34+\frac34>1\).

exq: JM20250403203 | Three angles, one relation

## Direction ratios
Any three numbers \(a,b,c\) that are proportional to \(l,m,n\) are **direction ratios** of the line. They are the components of a vector along the line. The line through \(P\) and \(Q\) has the direction ratios \(x_2-x_1,\ y_2-y_1,\ z_2-z_1\).

thm: From ratios to cosines
\[l=\pm\frac a{\sqrt{a^2+b^2+c^2}},\quad m=\pm\frac b{\sqrt{a^2+b^2+c^2}},\quad n=\pm\frac c{\sqrt{a^2+b^2+c^2}}\]
with the same sign everywhere.
end

proof: dividing by the length
\(a=kl,\ b=km,\ c=kn\) for some number \(k\neq0\).
So \(a^2+b^2+c^2=k^2(l^2+m^2+n^2)=k^2\), and \(k=\pm\sqrt{a^2+b^2+c^2}\).
\(l=\dfrac ak\), \(m=\dfrac bk\), \(n=\dfrac ck\) with the same \(k\). The two signs belong to the two directions of the line.
end

- Direction cosines are fixed except for the sign. Direction ratios may be multiplied by any number that is not zero.
- A line that is equally inclined to the axes has the direction ratios \(\pm1,\pm1,\pm1\). This gives 4 different lines through the origin.

note: Read the direction from the standard form only
In \(\frac{2-x}3=\frac{3y-2}{4}=4-z\) the direction is not \((3,4,1)\). First write \(\frac{x-2}{-3}=\frac{y-\frac23}{\frac43}=\frac{z-4}{-1}\). The coefficients of \(x,y,z\) must be 1.
end

## The angle between two lines
The angle between two lines is the angle between their directions. If the lines do not meet, think of parallel lines through one point.

thm: Angle between lines with the directions \((a_1,b_1,c_1)\) and \((a_2,b_2,c_2)\)
\[\cos\theta=\frac{|a_1a_2+b_1b_2+c_1c_2|}{\sqrt{a_1^2+b_1^2+c_1^2}\,\sqrt{a_2^2+b_2^2+c_2^2}}\]
(acute angle). With direction cosines this is \(\cos\theta=|l_1l_2+m_1m_2+n_1n_2|\).
- Perpendicular: \(a_1a_2+b_1b_2+c_1c_2=0\).
- Parallel: \(\dfrac{a_1}{a_2}=\dfrac{b_1}{b_2}=\dfrac{c_1}{c_2}\).
end

proof: the formula for \(\cos\theta\)
Let \(\vec b_1=(a_1,b_1,c_1)\) and \(\vec b_2=(a_2,b_2,c_2)\). Their dot product is \(\vec b_1\cdot\vec b_2=|\vec b_1||\vec b_2|\cos\varphi\), where \(\varphi\) is the angle between the vectors.
So \(\cos\varphi=\dfrac{a_1a_2+b_1b_2+c_1c_2}{|\vec b_1||\vec b_2|}\).
Lines have no arrow. Their acute angle is \(\varphi\) or \(180^\circ-\varphi\), and the cosines differ only in sign. So we take the absolute value.
\(\cos\theta=0\) gives the condition for perpendicular lines. Parallel lines have proportional directions.
end

exq: JM20240405175 | Standard form first, then the right angle

For the angle of a triangle take the two vectors that start at that corner. Then do not use the absolute value, because the angle can be obtuse.

## A direction at right angles to two lines
The cross product \(\vec b_1\times\vec b_2\) is at right angles to both \(\vec b_1\) and \(\vec b_2\). This is the most useful step of the whole chapter.

fig: l3b | The direction \(\vec b_1\times\vec b_2\)

\[\vec b_1\times\vec b_2=\begin{vmatrix}\hat i&\hat j&\hat k\\a_1&b_1&c_1\\a_2&b_2&c_2\end{vmatrix}\]

Always check the result: its dot product with both directions must be 0.

exq: JM20260406116 | A line perpendicular to two others

## Projection of a segment on a line
The projection of \(\overrightarrow{PQ}\) on a line with the unit vector \(\hat u\) is \(|\overrightarrow{PQ}\cdot\hat u|\).

thm: Projections on the axes
If the projections of a segment on the axes are \(p,q,r\), then its length is \(\sqrt{p^2+q^2+r^2}\), and its direction ratios are \(\pm p,\pm q,\pm r\).
end

proof: the length from the projections
Let \(\overrightarrow{PQ}=u\hat i+v\hat j+w\hat k\). Its projections on the axes are \(|u|=p,\ |v|=q,\ |w|=r\).
So \(PQ=\sqrt{u^2+v^2+w^2}=\sqrt{p^2+q^2+r^2}\).
The direction ratios are \(u,v,w\), that is, \(\pm p,\pm q,\pm r\). The projections alone do not tell the signs.
end

The projection \(P'Q'\) of a segment \(PQ\) on a line.

fig: l3c | The projection \(P'Q'\)

exn: AL-12M23-DY2-2 | Projections on the axes

exq: JM20240408160 | A point given by angles

## Direction cosines given by two equations
Sometimes \(l,m,n\) satisfy one linear and one quadratic equation. Together they give two lines, and the angle between these two lines is asked.

1. Take one letter from the linear equation, for example \(n=l+m\).
2. Put it into the quadratic equation. You get an equation in two letters only.
3. Factorise. Each factor gives one ratio, so one direction \((l:m:n)\).
4. Find the angle with the formula. You do not need the true direction cosines, because the lengths are divided out.

exq: JM20260123113 | Two equations for \(l,m,n\)

trick: When the quadratic does not factorise
You get \(Al^2+Blm+Cm^2=0\). Divide by \(m^2\). The product of the roots gives \(\frac{l_1l_2}{m_1m_2}=\frac CA\). Find \(\frac{n_1n_2}{m_1m_2}\) in the same way. If \(l_1l_2+m_1m_2+n_1n_2=0\), the lines are perpendicular.
end

## The bisector of the angle between two lines
Let \(\hat u\) and \(\hat v\) be **unit** vectors along two lines that meet. Then \(\hat u+\hat v\) and \(\hat u-\hat v\) are along the two bisectors, and they are at right angles to each other. If \(\hat u\cdot\hat v>0\), then \(\hat u+\hat v\) bisects the acute angle.

Unit vectors make a rhombus. Its diagonals are the two bisectors.

fig: l3d | Unit vectors make a rhombus

exq: JA202000001TG045 | The line that bisects the acute angle

sum:
- \(l^2+m^2+n^2=1\). Direction ratios divided by their length are direction cosines.
- \(\cos\theta=\dfrac{|\vec b_1\cdot\vec b_2|}{|\vec b_1||\vec b_2|}\). Right angle: \(\vec b_1\cdot\vec b_2=0\).
- Direction perpendicular to both: \(\vec b_1\times\vec b_2\).
- Bisectors: \(\hat u\pm\hat v\) with unit vectors.
end

pyq: JM20240129278 JM20220728156 JM20220627186

try:
A line makes \(60^\circ\) with the \(x\)-axis and \(45^\circ\) with the \(y\)-axis. Which acute angle does it make with the \(z\)-axis? || \(60^\circ\)
Find the direction cosines of the line from \((1,2,3)\) to \((3,5,9)\). || \(\frac27,\frac37,\frac67\)
For which \(k\) are the directions \((2,k,1)\) and \((3,-1,-2)\) perpendicular? || 4
Find a direction perpendicular to \((1,1,0)\) and \((0,1,1)\). || \((1,-1,1)\)
Find the acute angle between the lines \(\frac x1=\frac y1=\frac z2\) and \(\frac x2=\frac y{-1}=\frac z1\). || \(60^\circ\)
end

npown:
L1 | A line makes equal acute angles with the three axes. Find the cosine of this angle. || \(\frac1{\sqrt3}\)
L2 | Find the acute angle between two diagonals of a cube. || \(\cos^{-1}\frac13\)
L2 | Find the projection of the segment from \((1,2,3)\) to \((4,3,5)\) on the line with the direction \((2,1,2)\). || \(\frac{11}3\)
L2 | The direction cosines of two lines satisfy \(l+m+n=0\) and \(lm=0\). Find the acute angle between the lines. || \(60^\circ\)
L2 | A line makes the angles \(\alpha,\beta,\gamma\) with the axes. Find \(\cos2\alpha+\cos2\beta+\cos2\gamma\). || \(-1\)
end

# 4 | Equation of a Line
> Write a line in vector form and in symmetric form, and change one into the other.
> Use the general point of a line.
> Find points of a line at a given distance.
> Find a line that is perpendicular to two given lines.

start: A laser beam
A laser pointer sends light from one point in one direction. These two facts fix the whole beam. Where is the light after 1 unit, after 2 units, after \(\lambda\) units? That question is already the equation of a line.
end

## A point and a direction

A line is fixed by one point \(A\) and one direction \(\vec b\).

thm: Equation of a line through \(A(x_1,y_1,z_1)\) with the direction \((a,b,c)\)
- Vector form: \(\vec r=\vec a+\lambda\vec b\).
- Symmetric form: \(\dfrac{x-x_1}a=\dfrac{y-y_1}b=\dfrac{z-z_1}c\).
- Through two points \(A\) and \(B\): \(\vec r=\vec a+\lambda(\vec b-\vec a)\), so the direction is \((x_2-x_1,y_2-y_1,z_2-z_1)\).
end

proof: the three forms
fig: l4a | A point and a direction
Let \(R\) be any point of the line, with the position vector \(\vec r\). \(\overrightarrow{AR}=\vec r-\vec a\) is parallel to \(\vec b\).
So \(\vec r-\vec a=\lambda\vec b\) for some number \(\lambda\), that is, \(\vec r=\vec a+\lambda\vec b\). Conversely, every \(\lambda\) gives a point of the line.
Compare the coordinates: \(x=x_1+a\lambda,\ y=y_1+b\lambda,\ z=z_1+c\lambda\).
Solve each for \(\lambda\) and put the three values equal: this is the symmetric form.
If two points \(A,B\) are given, \(\overrightarrow{AB}=\vec b-\vec a\) is a direction of the line.
end

- One line has many equations. You may take any other point of the line and any multiple of the direction.
- A zero below means that this coordinate is constant: \(\frac{x-2}0=\frac{y-1}3=\frac z4\) is the line with \(x=2\) and \(\frac{y-1}3=\frac z4\). It is no division by zero.
- The \(x\)-axis is \(y=z=0\). A line parallel to it is \(y=b,\ z=c\).

exn: BB-26-2-017 | Reading a vector equation

## The general point
Put each part of the symmetric form equal to \(\lambda\). Then every point of the line is
\[P=(x_1+a\lambda,\ y_1+b\lambda,\ z_1+c\lambda).\]
This is the **general point**. In almost every question you write the general point, use the condition of the question, and find \(\lambda\).

- The line meets the \(yz\)-plane: put \(x_1+a\lambda=0\).
- A point is on the line when one and the same \(\lambda\) fits all three coordinates.

trick: Points at a given distance along the line
The distance from \(A\) to the point with the parameter \(\lambda\) is \(|\lambda|\,|\vec b|\). So the points at the distance \(d\) from \(A\) are
\[\vec a\pm\frac d{|\vec b|}\vec b.\]
Look at the length of the direction first. For \((6,2,3)\) it is 7, and a distance of 21 is just three steps.
end

The two points of a line at the distance \(d\) from \(A\).

fig: l4b | Two points at the distance \(d\)

exq: JM20240131274 | A point 21 units away

If the distance is measured from a point \(R\) that is **not** on the line, write \(PR^2=d^2\) with the general point. This gives a quadratic equation in \(\lambda\), and two points.

exq: JM20260405214 | Two points of a line at the same distance

note: The midpoint is easier
In such a question the midpoint of \(PQ\) is the foot of the perpendicular from \(R\). Its parameter is half of the sum of the roots of the quadratic equation. Often you do not need the roots at all.
end

## A line perpendicular to two lines
If a line is perpendicular to the directions \(\vec b_1\) and \(\vec b_2\), its direction is \(\vec b_1\times\vec b_2\). With a point of the line the equation is complete.

fig: l4c | A line perpendicular to two directions

exq: JM20250407210 | Compare the direction and one point

## A right angle at a given point
Sometimes the sides of a triangle are asked, and one side lies on a given line. Then use two facts: the general point for the unknown corner, and an angle with the given direction.

exn: AL-12M23-O2-20 | An isosceles right-angled triangle

## A line given by two equations {adv}
Two planes that are not parallel meet in a line. So two linear equations together, for example \(x-y+2z=5,\ 3x+y+z=6\), are also a line. To get the symmetric form:

1. The direction is the cross product of the two normals: \((1,-1,2)\times(3,1,1)=(-3,5,4)\).
2. For a point put one coordinate equal to 0. With \(z=0\): \(x-y=5\) and \(3x+y=6\) give \(x=\frac{11}4,\ y=-\frac94\).
3. The line is \(\dfrac{x-\frac{11}4}{-3}=\dfrac{y+\frac94}5=\dfrac z4\).

A form such as \(x=ay+b,\ z=cy+d\) is faster: both equations hold \(y\), so \(\dfrac{x-b}a=\dfrac y1=\dfrac{z-d}c\).

sum:
- \(\vec r=\vec a+\lambda\vec b\) and \(\dfrac{x-x_1}a=\dfrac{y-y_1}b=\dfrac{z-z_1}c\).
- General point \((x_1+a\lambda,\ y_1+b\lambda,\ z_1+c\lambda)\): the start of almost every solution.
- Distance along the line \(=|\lambda||\vec b|\).
- Perpendicular to two lines: direction \(\vec b_1\times\vec b_2\).
end

pyq: JM20250129203 JM20240404169 JM20250404115

try:
Write the line through \((1,2,3)\) and \((3,5,9)\) in symmetric form. || \(\frac{x-1}2=\frac{y-2}3=\frac{z-3}6\)
Where does the line \(\frac{x-1}2=\frac{y+1}3=\frac{z-4}{-2}\) meet the \(xy\)-plane? || \((5,5,0)\)
Find the direction of the line \(\frac{1-x}2=\frac{2y+1}4=\frac z3\). || \((-2,2,3)\)
Does \((7,8,-2)\) lie on the line \(\frac{x-1}2=\frac{y+1}3=\frac{z-4}{-2}\)? || Yes, with \(\lambda=3\)
Find the points of the line \(\frac{x-1}2=\frac{y-2}{1}=\frac{z}{2}\) at the distance 6 from \((1,2,0)\). || \((5,4,4)\) and \((-3,0,-4)\)
end

own:
L2 | The line through \((2,-1,4)\) and \((5,2,1)\) meets the \(zx\)-plane in \(P\). Find the distance of \(P\) from the origin. || \(3\sqrt2\)
L2 | Find the line through \((1,2,3)\) that is perpendicular to the lines \(\frac x1=\frac y2=\frac z1\) and \(\frac x2=\frac y1=\frac z{-1}\). || \(\frac{x-1}{1}=\frac{y-2}{-1}=\frac{z-3}{1}\)
L2 | The point \((a,b,1)\) lies on the line through \((2,3,5)\) and \((4,7,7)\). Find \(a+b\). || \(-7\)
L2 | A line passes through \((1,-1,2)\) and is parallel to \(\frac{x}{2}=\frac{y}{-3}=\frac{z}{6}\). Find the sum of the coordinates of its point that is 14 units from \((1,-1,2)\) and has a positive \(x\)-coordinate. || 12
L2 | The line \(x=2y+3,\ z=3y-1\) meets the \(yz\)-plane in \((0,b,c)\). Find \(b-c\). || 4
L3 | The points \(P\) and \(Q\) lie on the line \(\frac{x-1}2=\frac{y}{1}=\frac{z+1}{2}\) at the distance 5 from \(R(3,4,1)\). Find \(PQ\). || \(2\sqrt{17}\)
L3 | A line through the origin meets the line \(\frac{x-1}1=\frac{y-2}1=\frac{z-3}1\) at a right angle. Find its direction. || \((-1,0,1)\)
end

npown:
L1 | Find the point in which the line \(\vec r=3\hat i-2\hat j+6\hat k+\lambda(\hat i+2\hat j-3\hat k)\) meets the \(xy\)-plane. || \((5,2,0)\)
L1 | Find the direction ratios of the line \(2x-1=3y+2=6-z\). || \((3,2,-6)\)
L2 | The line through \((1,2,1)\) and \((3,4,k)\) is perpendicular to the line \(\frac x1=\frac y3=\frac z2\). Find \(k\). || \(-3\)
L2 | Find the points of the line \(\frac{x+1}{3}=\frac{y-2}{4}=\frac{z}{12}\) at the distance 26 from \((-1,2,0)\). || \((5,10,24)\) and \((-7,-6,-24)\)
L2 | Find the equation of the line through \((2,0,-1)\) that is parallel to the \(y\)-axis. || \(x=2,\ z=-1\)
L2 | A line passes through \(A(1,1,1)\) and \(B(4,5,13)\). Find the sum of the coordinates of the point \(C\) of the segment \(AB\) with \(AC=\frac{13}2\). || \(\frac{25}{2}\)
L3 | A line through \((0,1,2)\) meets the \(x\)-axis in \((a,0,0)\), where \(a>0\), and makes the angle \(60^\circ\) with the \(x\)-axis. Find \(a\). || \(\frac{\sqrt{15}}3\)
L1 | Find the equation of the \(z\)-axis in vector form. || \(\vec r=\lambda\hat k\)
L1 | Find \(k\) if \((4,k,-1)\) lies on the line \(\frac{x-2}1=\frac{y+1}2=\frac{z-3}{-2}\). || 3
L2 | Find a unit vector along the line \(\frac{x-1}{2}=\frac{y+3}{-1}=\frac{z}{2}\). || \(\pm\frac13(2,-1,2)\)
L2 | The line through \((1,0,2)\) with the direction \((1,1,k)\) passes through \((4,3,11)\). Find \(k\). || 3
end

# 5 | Intersecting and Coplanar Lines
> Decide whether two lines are parallel, intersecting or skew.
> Find the point where two lines meet.
> Use the determinant condition for coplanar lines.
> Find a line that meets two given lines.

start: A flyover and the road below
Two roads cross on the map, but cars never crash, because one road is a flyover. In a plane two lines meet or are parallel. In space there is a third case. How do you see it from the equations?
end

## Three positions of two lines
In a plane two different lines are parallel or they meet. In space there is a third case.

fig: l5a | Parallel, intersecting and skew lines

def: Skew lines
Two lines that are not parallel and do not meet are **skew**. No plane contains both of them.
end

Lines that are parallel or that meet lie in one plane. They are **coplanar**.

For \(\vec r=\vec a_1+\lambda\vec b_1\) and \(\vec r=\vec a_2+\mu\vec b_2\) decide in this order:

1. Are the directions proportional? Then the lines are parallel. If a point of one also lies on the other, they are the same line.
2. If not, calculate \((\vec a_2-\vec a_1)\cdot(\vec b_1\times\vec b_2)\). If it is 0 the lines meet, otherwise they are skew.

exn: AL-12M23-O2-9 | True or false in space

## The point where two lines meet
Write the general point of each line, **with two different letters**. Put the three coordinates equal. Solve two of the equations for \(\lambda\) and \(\mu\), and check the third one.

note: Two letters
\(\lambda\) for both lines is the most common mistake here. The two lines reach the common point with different values of the parameter.
end

exq: JM20260124113 | The point of intersection, then lengths

## The condition for coplanar lines

Two lines that are not parallel lie in one plane exactly when they meet. We can test this without finding the meeting point.

thm: Coplanar lines
\[\begin{vmatrix}x_2-x_1&y_2-y_1&z_2-z_1\\a_1&b_1&c_1\\a_2&b_2&c_2\end{vmatrix}=0\]
end

proof: the determinant is zero
Let \(A_1\) and \(A_2\) be points of the two lines, and \(\vec b_1,\vec b_2\) their directions (not parallel).
Both lines lie in one plane exactly when \(\overrightarrow{A_1A_2}\) lies in the plane of \(\vec b_1\) and \(\vec b_2\).
Three vectors lie in one plane exactly when the box on them has no volume: \(\overrightarrow{A_1A_2}\cdot(\vec b_1\times\vec b_2)=0\).
Written with coordinates, this scalar triple product is the determinant.
end

- If a constant is missing in the equations, this determinant gives an equation for it.
- The determinant is also 0 for parallel lines. If the question says "intersect", check that the directions are not proportional.

exn: BB-26-2-005 | A constant in the directions

exq: JA201300002TG053 | A constant in a point and in a direction

## A line that meets two given lines
Let \(P\) be the general point of the first line and \(Q\) the general point of the second one. The line \(PQ\) is the line we look for. The question gives one more condition:

- **It has a given direction.** Then \(\overrightarrow{PQ}\) is proportional to this direction. Two equations give \(\lambda\) and \(\mu\).
- **It passes through a given point \(A\).** Then \(\overrightarrow{AP}\) and \(\overrightarrow{AQ}\) are proportional.
- **It is perpendicular to both lines.** This is the line of the shortest distance, see the next lecture.

fig: l5b | A line that meets two lines

exq: JM20260121212 | The direction is given

exq: JM20240130282 | A point is given

trick: \(PQ=|k|\) times a known length
If \(\overrightarrow{PQ}\) is parallel to \(\vec v\), write \(\overrightarrow{PQ}=k\vec v\). You get three linear equations for \(\lambda,\mu,k\). Then \(PQ=|k||\vec v|\), and you do not need the points \(P\) and \(Q\) at all if only the length is asked.
end

## A line through the origin
A line through the origin with the direction \(\vec d\) is \(t\vec d\). If it is perpendicular to two lines, then \(\vec d=\vec b_1\times\vec b_2\). Then find where it meets one of them.

exq: JM20260408223 | From the origin, perpendicular to two lines

exn: AL-12M23-O1-25 | Two lines through the origin

sum:
- Directions proportional: parallel. Otherwise \((\vec a_2-\vec a_1)\cdot(\vec b_1\times\vec b_2)=0\): they meet. Not 0: skew.
- For the common point use two different parameters and check the third equation.
- A line that meets two lines: general points \(P\) and \(Q\), then the condition on \(\overrightarrow{PQ}\).
end

pyq: JM20260402113 JM20250403110 JM20250407115 JA201900002TG046

try:
Do the lines \(\frac x1=\frac y2=\frac z3\) and \(\frac{x-2}2=\frac{y-4}4=\frac{z-5}6\) meet? || No, they are parallel and different.
Find the common point of \(\vec r=\lambda(1,1,1)\) and \(\vec r=(3,1,2)+\mu(1,-1,0)\). || \((2,2,2)\)
Are the lines \(\frac x1=\frac y1=\frac z1\) and \(\frac{x-1}1=\frac{y}{2}=\frac{z}{3}\) coplanar? || No, they are skew.
For which \(k\) do the lines \(\frac x1=\frac y1=\frac z1\) and \(\frac{x-k}1=\frac{y}{2}=\frac{z}{3}\) meet? || 0
How many common points can two skew lines have? || None
end

npown:
L1 | Find the point where the line \(\frac{x-1}{2}=\frac{y-1}{1}=\frac{z-1}{3}\) meets the line \(x=3,\ y=2\). || \((3,2,4)\)
L2 | The lines \(\frac{x-1}2=\frac{y-2}3=\frac{z-3}4\) and \(\frac{x-4}5=\frac{y-1}2=\frac{z}{1}\) meet. Find the sum of the coordinates of the common point. || \(-3\)
L2 | Find the point where the lines \(\vec r=(1,0,2)+\lambda(1,1,1)\) and \(\vec r=(5,2,3)+\mu(2,0,-1)\) meet. || \((3,2,4)\)
L2 | The lines \(\frac{x}{1}=\frac{y}{2}=\frac{z}{k}\) and \(\frac{x-1}{1}=\frac{y-1}{0}=\frac{z-1}{1}\) are coplanar. Find \(k\). || 1
L2 | A line parallel to the \(z\)-axis meets the lines \(y=x,\ z=0\) and \(y=2x-3,\ z=4\). Find the point in which it meets the first one. || \((3,3,0)\)
L2 | How many of the 12 edges of a cube are skew to a given edge? || 4
end

# 6 | Shortest Distance Between Lines
> Understand why the shortest distance is perpendicular to both lines.
> Use the formula for skew lines and the formula for parallel lines.
> Find the line of the shortest distance and its two end points.
> Use the shortest distance in a cube and in a box.

start: The shortest pipe between two pipes
Two straight pipes run through a factory in different directions. A plumber wants to join them with the shortest piece of pipe. How long is it, and at which angle does it meet the two pipes?
end

## The common perpendicular

Take two skew lines. Move a point \(P\) on the first and a point \(Q\) on the second. When is \(PQ\) shortest?

thm: Shortest distance between \(\vec r=\vec a_1+\lambda\vec b_1\) and \(\vec r=\vec a_2+\mu\vec b_2\)
\[d=\frac{\left|(\vec a_2-\vec a_1)\cdot(\vec b_1\times\vec b_2)\right|}{|\vec b_1\times\vec b_2|}\]
The lines meet exactly when \(d=0\).
end

proof: the formula for \(d\)
fig: l6a | The common perpendicular \(PQ\)
Move \(P\) on the first line and \(Q\) on the second one until \(PQ\) is as short as possible. If \(PQ\) were not perpendicular to one of the lines, moving its end on that line would make it shorter.
So \(PQ\) is perpendicular to both lines, and its direction is \(\vec b_1\times\vec b_2\). Let \(\hat n\) be the unit vector of this direction.
Let \(A\) and \(B\) be the points \(\vec a_1\) and \(\vec a_2\). Then \(\overrightarrow{AB}=\overrightarrow{AP}+\overrightarrow{PQ}+\overrightarrow{QB}\).
Take the dot product with \(\hat n\). \(\overrightarrow{AP}\) and \(\overrightarrow{QB}\) lie along the lines, so they give 0: \(\overrightarrow{AB}\cdot\hat n=\overrightarrow{PQ}\cdot\hat n=\pm PQ\).
So \(d=|(\vec a_2-\vec a_1)\cdot\hat n|\) with \(\hat n=\dfrac{\vec b_1\times\vec b_2}{|\vec b_1\times\vec b_2|}\).
end

Work in this order: read \(\vec a_1,\vec b_1,\vec a_2,\vec b_2\) from the standard form, find \(\vec b_1\times\vec b_2\), its length, then the dot product.

exq: JM20250123206 | The formula step by step

note: Make the cross product small
Only the direction of \(\vec b_1\times\vec b_2\) matters. If you get \((6,-12,18)\), use \((1,-2,3)\) in the numerator **and** in the denominator. The value of \(d\) does not change.
end

## A constant from the shortest distance
If \(d\) is given, the formula has an absolute value. So there are usually **two** values of the constant.

exq: JM20240127184 | Two values of \(\lambda\)

## Parallel lines

If \(\vec b_1\) and \(\vec b_2\) are parallel, then \(\vec b_1\times\vec b_2=\vec 0\) and the formula above cannot be used. We need another one.

thm: Distance between parallel lines
\[d=\frac{\left|(\vec a_2-\vec a_1)\times\vec b\right|}{|\vec b|}\]
end

proof: the distance between parallel lines
fig: l6b | Two parallel lines
Let \(A\) and \(B\) be the points \(\vec a_1\) and \(\vec a_2\), and \(\theta\) the angle between \(\overrightarrow{AB}\) and \(\vec b\).
The distance is the height \(d=AB\sin\theta\).
\(|\overrightarrow{AB}\times\vec b|=AB\,|\vec b|\sin\theta=d\,|\vec b|\). Divide by \(|\vec b|\).
end

exq: JM20240408289 | First look at the directions

## The end points and the line of the shortest distance
If the question asks for the points \(P\) and \(Q\), or for the equation of the common perpendicular:

1. Write the general points \(P(\lambda)\) and \(Q(\mu)\).
2. \(\overrightarrow{PQ}\cdot\vec b_1=0\) and \(\overrightarrow{PQ}\cdot\vec b_2=0\). These are two linear equations.
3. Solve them, and put \(\lambda,\mu\) back.

exq: JM20240129279 | The two end points

exn: BB-26-5-001 | The line that is perpendicular to both

trick: A faster way to \(P\) and \(Q\)
\(\overrightarrow{PQ}\) is parallel to \(\vec n=\vec b_1\times\vec b_2\). So put \(\overrightarrow{PQ}\) proportional to \(\vec n\). Often two of the three components give \(\lambda\) and \(\mu\) at once, because \(\vec n\) has a zero.
end

## Cube and box
Put one corner at the origin and the edges along the axes. Then every edge, face diagonal and body diagonal has a simple direction.

A unit cube: a face diagonal and a body diagonal that do not meet.

fig: l6c | Two diagonals of a cube

exq: JA202300001AOD006 | Diagonals of a cube

exn: BB-26-5-003 | Edges and body diagonals of a box

sum:
- Skew lines: \(d=\dfrac{|(\vec a_2-\vec a_1)\cdot(\vec b_1\times\vec b_2)|}{|\vec b_1\times\vec b_2|}\).
- Parallel lines: \(d=\dfrac{|(\vec a_2-\vec a_1)\times\vec b|}{|\vec b|}\).
- End points: \(\overrightarrow{PQ}\perp\vec b_1\) and \(\overrightarrow{PQ}\perp\vec b_2\).
- A given \(d\) with a constant usually has two solutions.
end

pyq: JM20260124207 JM20250404219 JM20240201177 JA202400001TG002

try:
Find the shortest distance between the \(x\)-axis and the line \(y=3,\ z=4\). || 5
Find the shortest distance between the \(z\)-axis and the line \(x=2,\ z=5\). || 2
Two lines have the directions \((1,0,0)\) and \((0,1,0)\) and pass through \((1,2,3)\) and \((4,5,7)\). Find the shortest distance. || 4
Find the distance between the parallel lines \(\vec r=\lambda(1,2,2)\) and \(\vec r=(3,0,0)+\mu(1,2,2)\). || \(2\sqrt2\)
What is the shortest distance between two lines that meet? || 0
end

npown:
L1 | Find the shortest distance between the line \(x=1,\ y=2\) and the \(x\)-axis. || 2
L1 | Find the shortest distance between the lines \(y=0,z=0\) and \(x=0,z=7\). || 7
L1 | Find the distance between the parallel lines \(x=1,\ y=2\) and \(x=4,\ y=6\). || 5
L2 | Find the shortest distance between \(\vec r=\lambda(1,1,0)\) and \(\vec r=(0,0,1)+\mu(0,1,1)\). || \(\frac1{\sqrt3}\)
L2 | Find the shortest distance between the lines \(\frac{x-1}1=\frac{y}{2}=\frac{z}{2}\) and \(\frac{x}{2}=\frac{y-1}{1}=\frac{z}{-2}\). || \(\frac43\)
L2 | For which values of \(k\) is the shortest distance between the \(x\)-axis and the line \(\frac{x}{1}=\frac{y-k}{1}=\frac{z}{1}\) equal to \(\sqrt2\)? || \(\pm2\)
L2 | The edge of a cube is 6. Find the shortest distance between a body diagonal and an edge that does not meet it. || \(3\sqrt2\)
L2 | The edge of a cube is 3. Find the shortest distance between a face diagonal of the base and the diagonal of the top face that is not parallel to it. || 3
L2 | Find the distance between the lines \(\frac{x-1}2=\frac{y-2}{-1}=\frac{z}{2}\) and \(\frac{x-3}{4}=\frac{y+1}{-2}=\frac{z-1}{4}\). || \(\sqrt5\)
L3 | \(P\) lies on \(\vec r=\lambda(1,1,1)\) and \(Q\) on \(\vec r=(3,0,0)+\mu(0,1,-1)\). \(PQ\) is perpendicular to both lines. Find \(P\). || \((1,1,1)\)
L3 | The shortest distance between \(\vec r=\lambda(1,0,1)\) and \(\vec r=(1,k,0)+\mu(0,1,1)\) is \(\sqrt3\). Find the sum of all values of \(k\). || \(-2\)
L2 | Find the shortest distance between \(\vec r=(1,2,3)+\lambda(1,0,1)\) and \(\vec r=(4,2,0)+\mu(1,0,-1)\). || 0
end

# 8 | Distance of a Point From a Line
> Find the distance of a point from a line with the cross product.
> Find the same distance with the general point.
> Tell the perpendicular distance from the distance along a given direction.
> Work backwards from a given distance.

start: How far is the kite from the wire?
A kite flies near a straight electric wire. What counts for safety is the shortest distance between the kite and the wire. We know the position of the kite, one pole and the direction of the wire.
end

## The formula

Let the line pass through \(A\) with the direction \(\vec b\), and let \(P\) be a point outside.

thm: Distance of a point \(P\) from the line through \(A\) with the direction \(\vec b\)
\[d=\frac{|\overrightarrow{AP}\times\vec b|}{|\vec b|},\qquad d^2=AP^2-\left(\frac{\overrightarrow{AP}\cdot\vec b}{|\vec b|}\right)^2.\]
end

proof: both forms
fig: l8a | The distance \(PM\)
Let \(M\) be the foot of the perpendicular from \(P\), and \(\theta\) the angle between \(\overrightarrow{AP}\) and the line. In the right triangle \(AMP\), \(d=PM=AP\sin\theta\).
\(|\overrightarrow{AP}\times\vec b|=AP\,|\vec b|\sin\theta=d\,|\vec b|\). Divide by \(|\vec b|\): the first form.
\(AM\) is the projection of \(\overrightarrow{AP}\) on the line: \(AM=\dfrac{|\overrightarrow{AP}\cdot\vec b|}{|\vec b|}\).
Pythagoras: \(d^2=AP^2-AM^2\): the second form. It needs only one dot product, so it is often faster.
end

exq: JM20260405113 | The basic question

note: Distance of a point from an axis
For the \(x\)-axis take \(A=O\) and \(\vec b=\hat i\). You get \(\sqrt{y^2+z^2}\) again, as in Lecture 1.
end

## The line has to be found first
In many questions the line is not given directly. It joins two points, it is perpendicular to two lines, or it meets two lines. Find one point and the direction, and then use the formula.

exq: JM20240129182 | First the line, then the distance

## Distance along a given direction
"The distance of \(P\) from the line \(L\) **along** the line \(M\)" is not the perpendicular distance. Go from \(P\) in the direction of \(M\) until you reach \(L\) in a point \(Q\). The answer is \(PQ\).

\(PQ\) is measured in the direction of \(M\). It is longer than the perpendicular \(PN\).

fig: l8b | A distance in a given direction

1. Take the line through \(P\) with the direction \(\vec m\): \(Q=\vec p+r\,\vec m\).
2. Put \(Q\) into the equation of \(L\) and find \(r\).
3. The distance is \(|r|\,|\vec m|\).

exq: JM20250123211 | Along another line

exq: JM20260128103 | Two directions with equal distances

trick: Only \(r\) is needed
You do not have to calculate the point \(Q\). When \(r\) is known, multiply it by the length of the direction. With a direction such as \((2,3,6)\) or \((2,-3,6)\) the length is 7.
end

sum:
- \(d=\dfrac{|\overrightarrow{AP}\times\vec b|}{|\vec b|}\) or \(d^2=AP^2-(\text{projection of }AP)^2\).
- Along a direction \(\vec m\): \(Q=\vec p+r\vec m\) on the line, distance \(|r||\vec m|\).
- The perpendicular distance is the shortest of all.
end

pyq: JM20260121219 JM20260128225 JM20240127283

try:
Find the distance of \((3,4,5)\) from the \(z\)-axis. || 5
Find the distance of \((1,2,3)\) from the line \(x=1,\ y=5\). || 3
Find the distance of the origin from the line \(\vec r=(3,0,0)+\lambda(0,1,1)\). || 3
Find the distance of \((2,1,2)\) from the line \(\frac x1=\frac y0=\frac z0\). || \(\sqrt5\)
\(AP=13\) and the projection of \(AP\) on the line is 5. How far is \(P\) from the line? || 12
end

own:
L2 | Find the distance of the point \((3,1,2)\) from the line \(\frac{x-1}{1}=\frac{y+1}{1}=\frac{z}{-1}\). || \(\frac{4\sqrt6}{3}\)
L2 | The distance of \((k,0,0)\) from the line \(\frac x1=\frac y1=\frac z1\) is \(\sqrt6\). Find the positive value of \(k\). || 3
L2 | Find the distance of \((4,1,3)\) from the line \(\frac{x-1}{0}=\frac{y}{1}=\frac{z}{0}\) along the direction \((3,0,3)\). || \(3\sqrt2\)
L3 | \(P\) moves on the \(x\)-axis. Find its least distance from the line \(\frac{x}{1}=\frac{y-3}{4}=\frac{z-4}{-3}\). || 5
end

npown:
L1 | Find the distance of \((5,-6,8)\) from the \(x\)-axis. || 10
L1 | Find the distance of \((2,3,4)\) from the line \(y=7,\ z=1\). || 5
L1 | Find the distance of the origin from the line \(\frac{x-2}{0}=\frac{y-3}{0}=\frac{z-6}{1}\). || \(\sqrt{13}\)
L2 | Find the distance of \((1,2,3)\) from the line \(\frac x2=\frac y1=\frac z2\). || \(\frac{\sqrt{26}}3\)
L2 | Find the distance of the origin from the line through \((1,2,2)\) and \((3,1,0)\). || \(\frac{\sqrt{65}}3\)
L2 | Find the distance of \((3,-1,11)\) from the line through \((0,2,3)\) with the direction \((2,3,4)\). || \(\sqrt{53}\)
L2 | The corners of a triangle are \(A(0,0,0)\), \(B(2,2,1)\) and \(C(3,0,0)\). Find the length of the altitude from \(C\). || \(\sqrt5\)
L2 | Find the values of \(k\) for which the point \((1,k,0)\) has the distance 3 from the line \(\frac{x-1}{1}=\frac{y}{0}=\frac{z}{0}\). || \(\pm3\)
L2 | Find the distance of the point \((6,1,2)\) from the line \(\frac{x-1}1=\frac{y-1}1=\frac{z}1\) in the direction \((3,-2,0)\). || \(\sqrt{13}\)
L2 | Find the distance of the point \((1,1,1)\) from the line \(\frac{x-3}{1}=\frac{y-4}{1}=\frac{z-7}{1}\) in the direction \((2,3,6)\). || 7
L2 | The distance of \((a,a,a)\) from the \(z\)-axis is 6. Find its distance from the origin, if \(a>0\). || \(3\sqrt6\)
L3 | The line \(L\) passes through the origin and makes equal acute angles with the axes. The point \((1,2,k)\) has the distance \(\sqrt2\) from \(L\). Find the sum of all values of \(k\). || 3
L3 | Find the greatest possible distance of the point \((1,2,2)\) from a line through the origin. || 3
L1 | Find the distance of \((0,0,5)\) from the line \(\frac x3=\frac y4=\frac z0\). || 5
L1 | Find the distance of \((7,1,1)\) from the line \(\frac{x}{1}=\frac{y-1}{0}=\frac{z-1}{0}\). || 0
L2 | Find the distance of \((2,2,1)\) from the line through \((1,0,-1)\) with the direction \((0,1,0)\). || \(\sqrt5\)
L2 | The point \((k,0,0)\) is equally far from the \(y\)-axis and from the point \((1,2,0)\). Find \(k\). || \(\frac52\)
L2 | Find the distance of the centre of the cube with the opposite corners \((0,0,0)\) and \((2,2,2)\) from an edge. || \(\sqrt2\)
L2 | Find the distance of a corner of a unit cube from a body diagonal that does not pass through it. || \(\frac{\sqrt6}3\)
L3 | A cylinder has the \(z\)-axis as its axis and touches the line \(\frac{x-3}{4}=\frac{y-4}{-3}=\frac{z}{5}\). Find its radius. || 5
end

# 9 | Foot and Image in a Line
> Find the foot of the perpendicular from a point to a line.
> Find the image of a point in a line.
> Use foot and image to find missing constants.
> Combine the foot with lengths on the line.

start: The shadow on a pole
Light falls on a pole at a right angle and shows the point of the pole that is nearest to you. This point is the foot. Go the same distance again behind the pole, and you are at your image.
end

## The foot of the perpendicular
Let the line pass through \(A\) with the direction \(\vec b\). The foot \(M\) from \(P\) is the point of the line with \(\overrightarrow{PM}\perp\vec b\).

fig: l9a | The foot \(M\) and the image \(Q\)

1. Write the general point \(M=\vec a+\lambda\vec b\).
2. Find \(\overrightarrow{PM}\) and put \(\overrightarrow{PM}\cdot\vec b=0\). This is one linear equation for \(\lambda\).
3. Put \(\lambda\) back.

thm: The parameter of the foot
\[\lambda=\frac{\overrightarrow{AP}\cdot\vec b}{|\vec b|^2},\qquad M=\vec a+\lambda\vec b.\]
end

proof: \(\lambda=\dfrac{\overrightarrow{AP}\cdot\vec b}{|\vec b|^2}\)
\(M=\vec a+\lambda\vec b\), so \(\overrightarrow{AM}=\lambda\vec b\) and \(\overrightarrow{PM}=\overrightarrow{AM}-\overrightarrow{AP}=\lambda\vec b-\overrightarrow{AP}\).
\(\overrightarrow{PM}\cdot\vec b=0\) gives \(\lambda|\vec b|^2-\overrightarrow{AP}\cdot\vec b=0\).
Solve for \(\lambda\).
end

This is the projection of \(\overrightarrow{AP}\) on the line. If you remember it, step 2 takes one line.

exq: JM20260121114 | The foot, then a projection

## The image

A mirror keeps distances. Once the foot is known, the image is one step away.

thm: Image of \(P\) in a line
\[Q=2M-P.\]
end

proof: \(Q=2M-P\)
The image \(Q\) is as far behind the line as \(P\) is in front of it, on the line \(PM\). So \(M\) is the midpoint of \(PQ\).
\(M=\dfrac{P+Q}2\), so \(Q=2M-P\).
end

- \(PQ\) is perpendicular to the line, and the midpoint of \(PQ\) lies on the line. **These two facts** solve every question with an unknown constant.
- Every point \(R\) of the line has the same distance from \(P\) and from \(Q\).

exq: JM20260122113 | Two facts, two constants

exq: JM20260406115 | Image, then a point of the line

trick: Which fact first?
Look for the fact that has only one unknown. Often one coordinate is known in both points \(P\) and \(Q\). Their mean gives \(\lambda\) at once, without the right angle.
end

## Points on the line and the foot
Lengths on the line are easy to measure from \(M\). If \(R\) is a point of the line, then
\[PR^2=PM^2+MR^2,\qquad MR=|\lambda_R-\lambda_M|\,|\vec b|.\]

fig: l9b | The right triangle \(PMR\)

exq: JA20260517207 | A ratio on the line

exq: JM20250124221 | Image and a point of the line: an area

sum:
- Foot: \(M=\vec a+\lambda\vec b\) with \(\lambda=\dfrac{\overrightarrow{AP}\cdot\vec b}{|\vec b|^2}\).
- Image: \(Q=2M-P\).
- With constants: \(\overrightarrow{PQ}\perp\vec b\), and the midpoint of \(PQ\) lies on the line.
- \(PR^2=PM^2+MR^2\) for every point \(R\) of the line.
end

pyq: JM20260123222 JM20260408215 JM20240131183

try:
Find the foot of the perpendicular from \((3,4,5)\) to the \(y\)-axis. || \((0,4,0)\)
Find the image of \((3,4,5)\) in the \(x\)-axis. || \((3,-4,-5)\)
\(P\) is \((1,2,3)\) and the foot on a line is \((2,0,1)\). Find the image. || \((3,-2,-1)\)
Find the foot from \((3,0,0)\) to the line \(\frac x1=\frac y1=\frac z1\). || \((1,1,1)\)
The image of \((1,4,2)\) in a line is \((5,0,6)\). Which point of the line do you know? || \((3,2,4)\)
end

npown:
L1 | Find the foot of the perpendicular from \((2,-3,6)\) to the \(z\)-axis. || \((0,0,6)\)
L1 | Find the image of \((1,2,3)\) in the line \(x=4,\ y=0\). || \((7,-2,3)\)
L1 | Find the foot of the perpendicular from \((0,0,6)\) to the line \(\frac x1=\frac y1=\frac z2\). || \((2,2,4)\)
L2 | Find the image of \((1,2,3)\) in the line \(\frac x1=\frac y1=\frac z1\). || \((3,2,1)\)
L2 | Find the foot of the perpendicular from \((5,1,0)\) to the line \(\frac{x-1}{2}=\frac{y}{1}=\frac{z}{-2}\). || \((3,1,-2)\)
L2 | Find the image of \((4,3,2)\) in the line \(\frac{x-1}{1}=\frac{y-1}{2}=\frac{z-1}{1}\). || \(\left(\frac23,\frac{13}{3},\frac83\right)\)
L2 | The image of \((a,1,0)\) in the line \(\frac{x}{1}=\frac{y}{1}=\frac{z}{1}\) is \((b,c,2)\) and the foot is \((1,1,1)\). Find \(a+b+c\). || 3
L2 | Find the image of the origin in the line through \((1,0,0)\) and \((0,1,1)\). || \(\left(\frac43,\frac23,\frac23\right)\)
L2 | \(P\) is \((2,3,1)\) and \(Q\) is its image in the line \(\frac{x}{0}=\frac{y}{0}=\frac{z}{1}\). Find \(PQ\). || \(2\sqrt{13}\)
L3 | \(A\) is \((1,0,0)\) and \(B\) is \((3,0,4)\). \(R\) moves on the \(z\)-axis. Find the least value of \(AR+RB\). || \(4\sqrt2\)
L3 | The foot of the perpendicular from \((1,1,k)\) to the line \(\frac{x}{1}=\frac{y}{2}=\frac{z}{2}\) is 3 units from the origin. Find the sum of all values of \(k\). || \(-3\)
L1 | \(P\) is \((2,1,5)\), and \(Q\) is its image in the \(z\)-axis. Find \(Q\). || \((-2,-1,5)\)
L1 | The foot of the perpendicular from \(P\) to a line is \((1,2,0)\), and the image of \(P\) is \((-1,5,4)\). Find \(P\). || \((3,-1,-4)\)
L2 | Find the foot of the perpendicular from \((1,3,4)\) to the line \(\frac{x}{1}=\frac{y-1}{0}=\frac{z}{1}\). || \(\left(\frac52,1,\frac52\right)\)
L2 | \(M\) is the foot of the perpendicular from \((3,3,3)\) to the line \(\frac x2=\frac y{-1}=\frac z2\). Find \(OM\). || 3
L2 | Find \(k\) if the foot of the perpendicular from \((k,1,2)\) to the line \(\frac x1=\frac y1=\frac z1\) is \((3,3,3)\). || 6
L2 | \(A(1,2,2)\) and \(B(3,4,k)\) are image points of each other in a line with the direction \((1,1,-2)\). Find \(k\). || 4
L2 | Find the least distance between \((2,0,1)\) and a point of the line \(\frac{x-1}1=\frac{y+1}1=\frac z{-1}\). || \(\frac{2\sqrt6}{3}\)
L2 | The foot of the perpendicular from the origin to a line is \((2,-1,2)\). Find the distance of the point of the line that is 5 units from the origin from this foot. || 4
end

# 10 | Area in Space
> Find the area of a triangle and of a parallelogram with the cross product.
> Use base and height when the base lies on a given line.
> Find the area of a triangle whose sides lie on three lines.
> Split a quadrilateral or use its diagonals.

start: How much cloth for a tent?
The side of a tent is a triangle that stands slanting in space. No side of it is horizontal. You know the three corners. How much cloth do you need? One cross product gives the answer.
end

## The cross product gives the area

Two sides \(\vec u,\vec v\) that start at one corner make a parallelogram, and half of it is a triangle.

thm: Areas
- Triangle \(ABC\): \(\frac12|\overrightarrow{AB}\times\overrightarrow{AC}|\).
- Parallelogram with the sides \(\vec u,\vec v\): \(|\vec u\times\vec v|\).
- Any plane quadrilateral with the diagonals \(\vec d_1,\vec d_2\): \(\frac12|\vec d_1\times\vec d_2|\).
end

proof: the three areas
fig: l10a | A parallelogram and half of it
Let \(\theta\) be the angle between the sides \(\vec u\) and \(\vec v\). The height of the parallelogram on \(\vec u\) is \(|\vec v|\sin\theta\). Its area is \(|\vec u||\vec v|\sin\theta=|\vec u\times\vec v|\).
A diagonal divides the parallelogram into two equal triangles. So the triangle \(ABC\) has half of this area.
**Diagonals.** Let the diagonals \(AC=\vec d_1\) and \(BD=\vec d_2\) meet at the angle \(\varphi\). The triangles \(ABC\) and \(ADC\) have the base \(AC\), and their heights together are \(BD\sin\varphi\).
So the area is \(\frac12\,AC\cdot BD\sin\varphi=\frac12|\vec d_1\times\vec d_2|\).
end

exn: AL-12M23-DY10-2 | Three given corners

## Base on a line
Often two corners \(B,C\) lie on a given line and only the length \(BC\) is known. You need not find \(B\) and \(C\). The height is the distance of \(A\) from the line.

fig: l10b | A triangle with its base on a line

\[\text{Area}=\frac12\cdot BC\cdot h,\qquad h=\frac{|\overrightarrow{DA}\times\vec b|}{|\vec b|}\]
with any point \(D\) of the line.

exq: JM20250124110 | The base has a given length

exq: JM20260123109 | One corner on the line has to be found

note: Two points, one area
On the line there are two points \(C\) at a given distance from \(B\). Both give the same area, because the base and the height are the same.
end

## Parallelogram and quadrilateral
For a quadrilateral first look at the opposite sides. If they are equal and parallel, one cross product is enough. If not, use the diagonals.

exq: JM20240406191 | Test the shape first

exq: JM20260124123 | A parallelogram between two parallel lines

## A right angle or equal sides
- If \(PQ\perp PR\), the area is \(\frac12PQ\cdot PR\).
- With the foot \(M\) of \(P\) on the line \(QR\): area \(=\frac12\,QR\cdot PM\).
- If \(Q\) is the image of \(P\) in a line and \(R\) is a point of the line, then \(PQ=2PM\), and the area of \(PQR\) is \(PM\cdot MR\).

The angle between two sides is also enough: area \(=\frac12\,bc\sin A\). This is useful when two corners lie on two lines that meet in \(A\), at equal distances from \(A\).

sum:
- Triangle \(\frac12|\overrightarrow{AB}\times\overrightarrow{AC}|\), parallelogram \(|\vec u\times\vec v|\), quadrilateral \(\frac12|\vec d_1\times\vec d_2|\).
- Base on a line: \(\frac12\cdot BC\cdot h\) with \(h\) from Lecture 6.
- Two sides and the angle: \(\frac12bc\sin A\).
end

pyq: JM20250404214 JM20250408224

try:
Find the area of the triangle \((0,0,0)\), \((3,0,0)\), \((0,4,0)\). || 6
Find the area of the triangle with the corners \((1,0,0)\), \((0,1,0)\), \((0,0,1)\). || \(\frac{\sqrt3}2\)
Find the area of the parallelogram with the sides \((1,2,2)\) and \((2,1,-2)\). || 9
The diagonals of a quadrilateral are \((2,0,0)\) and \((0,3,4)\). Find its area. || 5
\(BC=6\) lies on the \(x\)-axis and \(A\) is \((1,3,4)\). Find the area of the triangle \(ABC\). || 15
end

dppx: JM20250123102 JM20250407214 JM20260406224 JM20240406272

own:
L2 | \(A\) is \((2,1,3)\). \(B\) and \(C\) lie on the line \(\frac{x}{1}=\frac{y}{2}=\frac{z}{2}\) with \(BC=6\). Find the area of the triangle \(ABC\). || \(\sqrt{26}\)
L2 | The area of the triangle \((0,0,0)\), \((1,2,2)\), \((k,0,0)\) is \(4\sqrt2\). Find the positive value of \(k\). || 4
L3 | Two lines through \(A\) have the directions \((1,2,2)\) and \((2,1,2)\). \(B\) and \(C\) are points on them with \(AB=AC=9\). Find the area of the triangle \(ABC\). || \(\frac{9\sqrt{17}}2\)
end

npown:
L1 | Find the area of the triangle with the corners \((1,2,3)\), \((4,2,3)\), \((1,6,3)\). || 6
L1 | Find the area of the parallelogram with the sides \(3\hat i\) and \(2\hat j+\hat k\). || \(3\sqrt5\)
L1 | The diagonals of a rhombus are 6 and 8 units long. Find its area. || 24
L2 | Find the area of the triangle \(A(1,1,1)\), \(B(2,3,3)\), \(C(3,0,3)\). || \(\frac{\sqrt{65}}{2}\)
L2 | Find the area of the parallelogram with the diagonals \((3,1,-2)\) and \((1,-3,4)\). || \(5\sqrt3\)
L2 | \(ABC\) has the corners \(A(0,0,0)\), \(B(2,0,0)\), \(C(1,2,k)\) and the area 3. Find the values of \(k\). || \(\pm\sqrt5\)
L2 | \(P\) is \((1,2,3)\). Its feet on the three axes are \(A,B,C\). Find the area of the triangle \(ABC\). || \(\frac72\)
L2 | An equilateral triangle has one corner \((3,0,3)\), and its opposite side lies on the line \(\frac x1=\frac y1=\frac z1\). Find its area. || \(2\sqrt3\)
L2 | Find the area of the triangle that the line \(\frac{x}{1}=\frac{y}{1}=\frac{z}{1}\) makes with \((1,0,0)\) when two of its points at the distance \(\sqrt6\) from each other are the other corners. || 1
L2 | Find the area of the quadrilateral \(A(0,0,0)\), \(B(3,0,0)\), \(C(4,2,2)\), \(D(1,2,2)\). || \(6\sqrt2\)
L2 | Find the area of the regular hexagon with the centre \((0,0,0)\) and one corner \((1,1,-2)\). || \(9\sqrt3\)
L3 | \(A\) is \((1,0,0)\), \(B\) is \((0,2,0)\), and \(C\) moves on the \(z\)-axis. Find the least area of the triangle \(ABC\). || 1
L3 | The corners of a triangle are \((a,0,0)\), \((0,a,0)\) and \((0,0,a)\), where \(a>0\). Its area is \(8\sqrt3\). Find \(a\). || 4
L1 | Find the area of the triangle with the corners \((0,0,0)\), \((1,1,0)\), \((0,1,1)\). || \(\frac{\sqrt3}2\)
L1 | Two sides of a triangle are 6 and 10 units long and enclose \(30^\circ\). Find its area. || 15
L2 | \(ABCD\) is a parallelogram with \(A(1,0,1)\), \(B(2,1,3)\), \(D(0,2,2)\). Find its area. || \(3\sqrt3\)
L2 | Find the area of the triangle that joins three corners of a cube with the edge 2, if every side is a face diagonal. || \(2\sqrt3\)
L2 | The lines \(\vec r=\lambda(1,0,0)\) and \(\vec r=\mu(1,2,2)\) meet in \(O\). \(A\) and \(B\) lie on them with \(OA=2\) and \(OB=3\). Find the area of the triangle \(OAB\). || \(2\sqrt2\)
L2 | The area of a triangle \(ABC\) is 12, and \(BC=8\) lies on a line. How far is \(A\) from this line? || 3
end

# 11 | Equation of a Plane
tag: adv
> Find the equation of a plane from a point and the normal.
> Find the normal from two directions in the plane.
> Use the intercept form and the vector form.
> Test whether four points or two lines lie in one plane.

start: A table with three legs never shakes
A chair with four legs may shake, a stool with three legs never does. Three points that are not in a line always fix exactly one plane. What is the equation of this plane?
end

## A point and the normal

A plane is fixed by one point \(A\) and a direction \(\vec n\) at right angles to it, the **normal**.

thm: Equation of a plane with the normal \((a,b,c)\)
- Through \(A(x_1,y_1,z_1)\): \(a(x-x_1)+b(y-y_1)+c(z-z_1)=0\), or \((\vec r-\vec a)\cdot\vec n=0\).
- General form: \(ax+by+cz=d\), or \(\vec r\cdot\vec n=d\). The coefficients are the components of the normal.
- Normal form: \(lx+my+nz=p\) with \(l^2+m^2+n^2=1\) and \(p\ge0\). Here \(p\) is the distance from the origin.
- Intercept form: \(\dfrac xa+\dfrac yb+\dfrac zc=1\). The plane meets the axes in \((a,0,0)\), \((0,b,0)\), \((0,0,c)\).
end

proof: the four forms
fig: l11a | A plane and its normal
Let \(R(x,y,z)\) be a point of the plane. \(\overrightarrow{AR}\) lies in the plane, so \(\overrightarrow{AR}\cdot\vec n=0\): \((\vec r-\vec a)\cdot\vec n=0\). In coordinates: \(a(x-x_1)+b(y-y_1)+c(z-z_1)=0\).
Put \(d=ax_1+by_1+cz_1\): \(ax+by+cz=d\).
Divide by \(\pm|\vec n|\) so that the normal becomes a unit vector and the right side is not negative: \(lx+my+nz=p\). The foot of the perpendicular from \(O\) is \(p(l,m,n)\), at the distance \(p\).
Let the plane meet the axes at \(a',b',c'\) (not 0). Put \((a',0,0)\) in \(ax+by+cz=d\): \(a=\dfrac d{a'}\), and in the same way \(b=\dfrac d{b'},\ c=\dfrac d{c'}\). Divide by \(d\): \(\dfrac x{a'}+\dfrac y{b'}+\dfrac z{c'}=1\).
end

- A missing letter means "parallel to that axis": \(2x+3y=6\) is parallel to the \(z\)-axis.
- A plane through the origin has \(d=0\).
- Planes parallel to \(ax+by+cz=d\) are \(ax+by+cz=k\).

note: Line and plane look similar, but they work in opposite ways
In the equation of a **line** the numbers \(a,b,c\) are a direction **along** the line. In the equation of a **plane** they are a direction **at right angles** to the plane.
end

## The normal from two directions
If two directions \(\vec u\) and \(\vec v\) are parallel to the plane, then \(\vec n=\vec u\times\vec v\). Every question of this type only hides the two directions in different words:

- the plane passes through three points \(A,B,C\): take \(\overrightarrow{AB}\) and \(\overrightarrow{AC}\);
- the plane is perpendicular to two planes: take their two normals;
- the plane contains a line and a point \(P\): take the direction of the line and \(\overrightarrow{AP}\);
- the plane contains one line and is parallel to another: take both directions;
- the plane contains two points and is perpendicular to a plane: take \(\overrightarrow{AB}\) and the normal of the given plane.

thm: Plane through \(A\) parallel to \(\vec u\) and \(\vec v\)
\[(\vec r-\vec a)\cdot(\vec u\times\vec v)=0,\qquad\begin{vmatrix}x-x_1&y-y_1&z-z_1\\u_1&u_2&u_3\\v_1&v_2&v_3\end{vmatrix}=0.\]
The form \(\vec r=\vec a+\lambda\vec u+\mu\vec v\) is the same plane.
end

proof: the normal is \(\vec u\times\vec v\)
fig: l11b | The normal \(\vec u\times\vec v\)
\(\vec u\) and \(\vec v\) are parallel to the plane and not parallel to each other. So the normal is perpendicular to both: \(\vec n=\vec u\times\vec v\).
Put this in \((\vec r-\vec a)\cdot\vec n=0\). This is a scalar triple product, so it can be written as the determinant.
Every vector of the plane is a combination \(\lambda\vec u+\mu\vec v\). So the points of the plane are \(\vec r=\vec a+\lambda\vec u+\mu\vec v\).
end

exn: AL-12M23-O1-12 | From two parameters to one equation

exq: JA201700002TG004 | Perpendicular to two planes

exq: JM20230413294 | Two points and a parallel line

exq: IIT201004111Q30 | A plane that contains a line

## The intercept form
The plane \(\frac xa+\frac yb+\frac zc=1\) cuts the axes in \(A,B,C\).

thm: The triangle \(ABC\) on the axes
- The centroid is \(\left(\frac a3,\frac b3,\frac c3\right)\). So a plane with the centroid \((\alpha,\beta,\gamma)\) is \(\frac x\alpha+\frac y\beta+\frac z\gamma=3\).
- The orthocentre is the foot of the perpendicular from the origin to the plane.
end

proof: the centroid and the orthocentre
fig: l11c | The triangle \(ABC\) on the axes
The corners are \((a,0,0),(0,b,0),(0,0,c)\). Their mean is \(\left(\dfrac a3,\dfrac b3,\dfrac c3\right)\).
If this is \((\alpha,\beta,\gamma)\), then \(a=3\alpha,\ b=3\beta,\ c=3\gamma\), and the plane is \(\dfrac x{3\alpha}+\dfrac y{3\beta}+\dfrac z{3\gamma}=1\).
**Orthocentre.** Let \(H\) be the foot of the perpendicular from \(O\) to the plane. \(OA\) is perpendicular to \(OB\) and \(OC\), so \(OA\perp BC\).
\(OH\) is a normal of the plane, so \(OH\perp BC\). So \(BC\) is perpendicular to the plane \(OAH\), and therefore \(AH\perp BC\).
In the same way \(BH\perp CA\). So \(H\) lies on two altitudes.
end

exq: JM20230412193 | The orthocentre

exn: AL-12M23-O1-4 | A plane through the feet of perpendiculars

## Four points, two lines
thm: Coplanar points and lines
- \(A,B,C,D\) lie in one plane when \(\overrightarrow{AB}\cdot(\overrightarrow{AC}\times\overrightarrow{AD})=0\).
- Two lines that meet or are parallel lie in one plane. If they meet, the normal is \(\vec b_1\times\vec b_2\).
end

proof: the two conditions
\(A,B,C,D\) lie in one plane exactly when \(\overrightarrow{AB},\overrightarrow{AC},\overrightarrow{AD}\) lie in one plane, that is, when the box on them has no volume.
If two lines meet, their common point and one more point of each line fix a plane that contains both. Its normal is perpendicular to both directions, so it is \(\vec b_1\times\vec b_2\).
If they are parallel, take \(\vec b\) and the vector from a point of one line to a point of the other.
end

The plane through a given point \(M\) that is farthest from the origin is at right angles to \(OM\), because the distance of any plane through \(M\) is at most \(OM\).

exn: AL-12M23-O1-27 | The plane farthest from the origin

sum:
- Point and normal: \(\vec n\cdot(\vec r-\vec a)=0\).
- Two directions in the plane: \(\vec n=\vec u\times\vec v\).
- Intercepts \(a,b,c\): \(\frac xa+\frac yb+\frac zc=1\). Orthocentre of \(ABC\) \(=\) foot from \(O\).
- Four points in one plane: the scalar triple product is 0.
end

pyq: IIT201204082Q57 JM20230411192 JM20220729272 JM20210318195

try:
Find the plane through \((1,2,3)\) with the normal \((2,-1,1)\). || \(2x-y+z=3\)
Find the intercepts of the plane \(2x+3y-4z=12\). || \(6,4,-3\)
Find the plane through \((1,0,0)\), \((0,2,0)\) and \((0,0,3)\). || \(6x+3y+2z=6\)
Find the plane through \((1,1,1)\) that is parallel to \(x-2y+3z=5\). || \(x-2y+3z=2\)
Which axis is parallel to the plane \(3x-5z=4\)? || The \(y\)-axis
end

npown:
L1 | Find the plane through \((3,-1,2)\) that is parallel to the \(xy\)-plane. || \(z=2\)
L1 | Find the intercept of the plane \(5x-2y+z=10\) on the \(y\)-axis. || \(-5\)
L2 | Find the plane that contains the \(x\)-axis and the point \((1,2,3)\). || \(3y-2z=0\)
L2 | Find the plane through the origin that is parallel to the directions \((1,1,0)\) and \((0,1,1)\). || \(x-y+z=0\)
L2 | Find the plane that bisects the segment from \((1,0,1)\) to \((3,4,-1)\) at right angles. || \(x+2y-z=6\)
L2 | The points \((1,0,0)\), \((0,1,0)\), \((0,0,1)\) and \((k,k,k)\) are coplanar. Find \(k\). || \(\frac13\)
L2 | Find the plane through \((1,1,1)\) that is perpendicular to the line \(\frac x2=\frac y3=\frac z{-4}\). || \(2x+3y-4z=1\)
end

# 12 | Distance of a Point From a Plane
tag: adv
> Find the distance of a point from a plane.
> Decide on which side of a plane a point lies.
> Find the distance between two parallel planes.
> Find a plane at a given distance.

start: The lamp and the ceiling
A lamp hangs in a room with a slanting ceiling. The shortest wire meets the ceiling at a right angle. Its length follows from one point and one equation.
end

## The formula

The shortest way from a point to a plane is perpendicular to the plane. So it runs along the normal.

thm: Distance of \(P(x_1,y_1,z_1)\) from \(ax+by+cz+d=0\)
\[p=\frac{|ax_1+by_1+cz_1+d|}{\sqrt{a^2+b^2+c^2}}\]
From the origin: \(\dfrac{|d|}{\sqrt{a^2+b^2+c^2}}\).
end

proof: the distance formula
fig: l12a | The distance \(PM\) from a plane
Let \(A\) be any point of the plane and \(\vec n=(a,b,c)\). The perpendicular \(PM\) has the direction \(\vec n\).
So \(PM\) is the length of the projection of \(\overrightarrow{AP}\) on the normal: \(PM=\dfrac{|(\vec p-\vec a)\cdot\vec n|}{|\vec n|}\).
\(\vec p\cdot\vec n=ax_1+by_1+cz_1\). \(A\) is on the plane, so \(\vec a\cdot\vec n=-d\).
So \(PM=\dfrac{|ax_1+by_1+cz_1+d|}{\sqrt{a^2+b^2+c^2}}\).
end

If the plane is not given directly, find its equation first. The distance is then one line.

exq: JM20230131294 | First the plane, then the distance

exn: AL-12M23-O1-14 | A plane in parametric form

exq: JM20230411292 | Two unknown numbers from two distances

## Sides of a plane
Put the point into \(ax+by+cz+d\). All points with a positive value lie on one side of the plane, all points with a negative value on the other side.

thm: Two points and a plane
The points \(P\) and \(Q\) are on the same side when the values at \(P\) and \(Q\) have the same sign. The plane divides \(PQ\) in the ratio \(-\dfrac{\text{value at }P}{\text{value at }Q}\).
end

proof: the ratio and the sides
Write \(E(P)=ax_1+by_1+cz_1+d\) for the value at \(P\). Let the plane cut \(PQ\) in the ratio \(k:1\).
The point of division is \(\dfrac{kQ+P}{k+1}\). It lies on the plane: \(k\,E(Q)+E(P)=0\).
So \(k=-\dfrac{E(P)}{E(Q)}\).
\(k\) is positive when the signs are opposite. Then the plane cuts the segment between \(P\) and \(Q\), so they are on opposite sides. For equal signs it does not.
end

exn: AL-12M23-DY7-1 | Which points are on the same side?

## Parallel planes
Write both planes with the **same** left side. Then only the constants are different.

thm: Distance between \(ax+by+cz+d_1=0\) and \(ax+by+cz+d_2=0\)
\[\frac{|d_1-d_2|}{\sqrt{a^2+b^2+c^2}}\]
end

proof: the difference of the constants
fig: l12b | Two parallel planes
Take a point \((x_1,y_1,z_1)\) of the first plane: \(ax_1+by_1+cz_1=-d_1\).
Its distance from the second plane is \(\dfrac{|ax_1+by_1+cz_1+d_2|}{\sqrt{a^2+b^2+c^2}}=\dfrac{|d_2-d_1|}{\sqrt{a^2+b^2+c^2}}\).
end

note: Same coefficients first
For \(2x+y+2z=8\) and \(4x+2y+4z=1\) divide the second one by 2 before you use the formula. The distance is \(\frac{|8-\frac12|}3=\frac52\).
end

exn: AL-12M23-O1-24 | Counting pairs

If one plane is given and the other one contains two lines, a finite distance is possible only when the planes are parallel. So both lines must be at right angles to the given normal. This gives the missing constants.

exq: IIT201004111Q51 | A plane and two lines

sum:
- \(p=\dfrac{|ax_1+by_1+cz_1+d|}{\sqrt{a^2+b^2+c^2}}\).
- Same sign: same side. Ratio \(-\frac{\text{value at }P}{\text{value at }Q}\).
- Parallel planes with equal left sides: \(\dfrac{|d_1-d_2|}{\sqrt{a^2+b^2+c^2}}\).
end

pyq: JA202300001TG003 JM20230124171 JM20220726275

try:
Find the distance of the origin from \(2x-2y+z=9\). || 3
Find the distance of \((1,2,3)\) from \(x+2y+2z=2\). || 3
Find the distance between \(x+2y-2z=4\) and \(x+2y-2z=13\). || 3
Are \((1,1,1)\) and \((3,0,0)\) on the same side of \(x+y+z=2\)? || Yes
Find the distance of \((3,-2,5)\) from the \(xy\)-plane. || 5
end

own:
L2 | Find the planes parallel to \(2x-y+2z=3\) at the distance 4 from it. Give the sum of their constants \(k\) in \(2x-y+2z=k\). || 6
L2 | A plane has equal intercepts \(a>0\) on the axes and the distance \(2\sqrt3\) from the origin. Find \(a\). || 6
L2 | Find the ratio in which the plane \(x+2y+z=8\) divides the segment from \((1,1,1)\) to \((3,2,5)\). || \(1:1\)
L2 | A point \((k,k,k)\) with \(k>0\) is equally far from the origin and from the plane \(x+y+z=6\). Find \(k\). || 1
L3 | A plane passes through \((1,1,1)\) and is as far from the origin as possible. Find its distance from \((3,3,3)\). || \(2\sqrt3\)
end

npown:
L1 | Find the distance of \((2,-1,3)\) from the plane \(3x-4z=1\). || \(\frac75\)
L2 | Find the values of \(k\) for which the plane \(2x+y-2z=k\) has the distance 5 from \((1,0,1)\). || \(\pm15\)
L2 | Find the distance of the point \((1,2,3)\) from the plane through \((1,0,0)\), \((0,1,0)\) and \((0,0,1)\). || \(\frac5{\sqrt3}\)
L2 | Two parallel faces of a cube lie in the planes \(2x-y+2z=1\) and \(2x-y+2z=10\). Find the volume of the cube. || 27
L2 | Find the locus of the points that are equally far from the planes \(x+y+z=2\) and \(x+y+z=8\). || \(x+y+z=5\)
L3 | A plane cuts the axes in \(A,B,C\) with \(OA=OB=3\) and \(OC=6\), all on the positive side. Find its distance from the origin. || 2
L1 | Find the distance of the origin from the plane \(\frac x2+\frac y2+\frac z2=1\). || \(\frac2{\sqrt3}\)
L1 | On which side of the plane \(x-y+z=1\) is \((2,0,3)\): the side of the origin or the other one? || The other side
L2 | Find the points of the \(z\)-axis at the distance 2 from the plane \(x+2y+2z=4\). || \((0,0,5)\) and \((0,0,-1)\)
L2 | Find the distance between the plane \(3x+4z=5\) and the parallel plane through \((1,1,3)\). || 2
L2 | Find the ratio in which the plane \(x+y+z=6\) divides the segment from \((0,0,0)\) to \((3,3,3)\). || \(2:1\)
L2 | Find the locus of the points at the distance 1 from the plane \(2x+2y+z=0\). || \(2x+2y+z=\pm3\)
end

# 13 | Foot and Image in a Plane
tag: adv
> Find the foot of the perpendicular and the image of a point in a plane.
> Find a plane from a point and its image.
> Project a segment and a line on a plane.
> Find the image of a line in a plane.

start: Look into a still lake
A mountain and its image in a still lake are equally far from the surface. The lake is a plane and the line from the peak to its image is perpendicular to it. This is all we need to calculate an image.
end

## Foot and image of a point

thm: Foot and image of \(P(x_1,y_1,z_1)\) in \(ax+by+cz+d=0\)
\[\frac{x-x_1}a=\frac{y-y_1}b=\frac{z-z_1}c=-\,k\,\frac{ax_1+by_1+cz_1+d}{a^2+b^2+c^2}\]
with \(k=1\) for the foot and \(k=2\) for the image.
end

proof: one formula for the foot and the image
fig: l13a | The foot \(M\) and the image \(Q\)
From \(P\) go along the normal. The points of this line are \((x_1+a\lambda,\ y_1+b\lambda,\ z_1+c\lambda)\).
Put them into the plane: \(\lambda(a^2+b^2+c^2)=-(ax_1+by_1+cz_1+d)\). This \(\lambda\) gives the foot \(M\).
So \(\dfrac{x-x_1}a=\dfrac{y-y_1}b=\dfrac{z-z_1}c=\lambda\).
\(M\) is the midpoint of \(PQ\), so the way from \(P\) to \(Q\) is twice as long: take \(2\lambda\).
end

exn: AL-12M23-DY9-1 | Foot and image

exq: JM20230411191 | The formula in one line

exq: JA202200001TG043 | First the plane, then the image

## The plane between a point and its image
If \(Q\) is the image of \(P\), then the plane bisects \(PQ\) at right angles. So its normal is \(\overrightarrow{PQ}\), and it passes through the midpoint of \(PQ\).

exn: AL-12M23-O4-2 | The plane from two points

exq: JA202000002TG044 | Point and image are given

note: Do not forget either fact
\(\overrightarrow{PQ}\) parallel to the normal is **not** enough. The midpoint must also satisfy the equation of the plane.
end

## Projection of a segment

Let \(A',B'\) be the feet of \(A,B\) on the plane. The segment \(A'B'\) is the shadow of \(AB\) in light that falls at a right angle.

thm: Length of the projection of \(AB\) on a plane with the normal \(\vec n\)
\[A'B'=\frac{|\overrightarrow{AB}\times\vec n|}{|\vec n|},\qquad A'B'^2=AB^2-\left(\frac{\overrightarrow{AB}\cdot\vec n}{|\vec n|}\right)^2.\]
end

proof: the length \(A'B'\)
fig: l13b | The projection \(A'B'\)
Let \(\varphi\) be the angle between \(\overrightarrow{AB}\) and the normal \(\vec n\).
\(\overrightarrow{AB}\) has a part along the normal, of the length \(AB|\cos\varphi|\), and a part in the plane, of the length \(AB\sin\varphi\). The second part is the projection \(A'B'\).
\(|\overrightarrow{AB}\times\vec n|=AB\,|\vec n|\sin\varphi\). Divide by \(|\vec n|\): the first form.
Pythagoras with the two parts gives the second form.
end

The constant of the plane does not matter here: parallel planes give the same length.

## Projection and image of a line
Take a line \(L\) and a plane.

- If \(L\) meets the plane in \(R\), then \(R\) is its own foot and its own image. Take one more point \(A\) of \(L\). The projection is the line through \(R\) and the foot of \(A\). The image is the line through \(R\) and the image of \(A\).
- If \(L\) is parallel to the plane, the image is parallel to \(L\). One image point is enough.

\(L\), its projection \(L_1\) and its image \(L_2\) meet in \(R\).

fig: l13c | A line, its projection and its image

exq: JA201300001TG007 | The feet of all points of a line

exq: JM201404060P72 | The image of a parallel line

exq: JM20210826110 | Distance from a projection

sum:
- \(\dfrac{x-x_1}a=\dfrac{y-y_1}b=\dfrac{z-z_1}c=-k\dfrac{\text{value at }P}{a^2+b^2+c^2}\): \(k=1\) foot, \(k=2\) image.
- From point and image: normal \(\overrightarrow{PQ}\), through the midpoint.
- Projection of a segment: \(\dfrac{|\overrightarrow{AB}\times\vec n|}{|\vec n|}\).
- For a line use the point where it meets the plane and one more point.
end

pyq: JA201800002TG058 JA201600002TG005 JM20230131293

try:
Find the foot of the perpendicular from \((2,3,4)\) to the plane \(z=1\). || \((2,3,1)\)
Find the image of \((2,3,4)\) in the plane \(x=5\). || \((8,3,4)\)
Find the foot of the perpendicular from the origin to \(x+2y+2z=9\). || \((1,2,2)\)
Find the image of the origin in \(x+y+z=3\). || \((2,2,2)\)
The image of \((1,1,1)\) in a plane is \((3,5,1)\). Find a normal of the plane. || \((1,2,0)\)
end

npown:
L1 | Find the image of \((1,-2,3)\) in the \(zx\)-plane. || \((1,2,3)\)
L1 | Find the foot of the perpendicular from \((4,5,6)\) to the plane \(y=1\). || \((4,1,6)\)
L2 | Find the image of \((1,2,3)\) in the plane \(x+y+z=9\). || \((3,4,5)\)
L2 | Find the foot of the perpendicular from \((3,0,1)\) to the plane \(2x-y+2z=-1\). || \((1,1,-1)\)
L2 | Find the plane in which \((0,2,4)\) is the image of \((2,0,0)\). || \(x-y-2z+4=0\)
L2 | The foot of the perpendicular from the origin to a plane is \((2,-1,2)\). Find the plane. || \(2x-y+2z=9\)
L2 | Find the length of the projection of the segment from \((1,0,2)\) to \((3,3,3)\) on the plane \(z=0\). || \(\sqrt{13}\)
L2 | Find the length of the projection of the segment from the origin to \((1,2,3)\) on the plane \(x+y+z=1\). || \(\sqrt2\)
L2 | Find the distance between \((1,1,1)\) and its image in the plane \(2x+2y+z=14\). || 6
L2 | \(A\) is \((1,2,3)\). Find the distance between its images in the planes \(x=0\) and \(y=0\). || \(2\sqrt5\)
L3 | \(A\) is \((0,0,2)\), \(B\) is \((3,4,3)\), and \(P\) moves in the plane \(z=0\). Find the least value of \(AP+PB\). || \(5\sqrt2\)
L3 | \(A\) is \((1,0,5)\) and \(B\) is \((4,4,2)\). \(P\) moves in the \(xy\)-plane. Find the greatest value of \(|AP-BP|\). || \(\sqrt{34}\)
L1 | Find the distance of \((1,2,7)\) from its image in the plane \(z=3\). || 8
L2 | Find the plane whose foot of the perpendicular from \((1,1,1)\) is \((3,0,3)\). || \(2x-y+2z=12\)
L2 | Find the image of \((4,1,0)\) in the plane \(x=y\). || \((1,4,0)\)
L2 | Find \(k\) if the image of \((1,0,k)\) in the plane \(x+y+z=7\) is \((3,2,5)\). || 3
L2 | Find the foot of the perpendicular from \((1,2,-1)\) to the plane \(x-y+z=4\). || \((3,0,1)\)
end

# 14 | Angle Between and Family of Planes
tag: adv
> Find the angle between two planes.
> Use the family of planes through a line.
> Find the planes that bisect the angles between two planes.
> Decide how three planes lie to each other.

start: Open a book
Stand a book on the table and open it. All its pages are planes through one line, the spine. The angle between two pages can have any value. One short equation describes all these pages.
end

## The angle between two planes
The angle between two planes is the angle between their normals (the acute one).

thm: Two planes with the normals \(\vec n_1,\vec n_2\)
- \(\cos\theta=\dfrac{|\vec n_1\cdot\vec n_2|}{|\vec n_1||\vec n_2|}\).
- Perpendicular: \(\vec n_1\cdot\vec n_2=0\).
- Parallel: \(\vec n_1\) and \(\vec n_2\) are proportional. If the constants have the same ratio too, it is one and the same plane.
end

proof: the angle between the normals
fig: l14a | The angle between two planes
Cut both planes with a plane perpendicular to their common line \(L\). In this section the planes appear as two lines at the angle \(\theta\).
The normals lie in the section and are perpendicular to these two lines. Turning two lines through \(90^\circ\) does not change the angle between them.
So \(\theta\) is the angle between the normals, and the formula for \(\cos\theta\) follows from the dot product.
\(\theta=90^\circ\) gives \(\vec n_1\cdot\vec n_2=0\), and parallel planes have parallel normals.
end

exn: AL-12M23-O1-10 | Parallel or the same plane?

## The line of intersection
If the planes are not parallel, they meet in a line with the direction \(\vec n_1\times\vec n_2\), because this line lies in both planes and is at right angles to both normals. A point of it: put one coordinate equal to 0 and solve the two equations.

exq: JA201800001TG048 | Two planes and their line

## The family of planes through a line

Let \(P_1=0\) and \(P_2=0\) be two planes that meet in the line \(L\).

thm: Family of planes
Every plane through the line \(P_1=0=P_2\) is \(P_1+\lambda P_2=0\), except the plane \(P_2=0\) itself.
end

proof: the family contains all planes through \(L\)
fig: l14b | Planes through one line
\(P_1+\lambda P_2=0\) is of the first degree, so it is a plane. At every point of \(L\) both \(P_1\) and \(P_2\) are zero. So \(L\) lies in this plane for every \(\lambda\).
Conversely, take a plane through \(L\) other than \(P_2=0\), and a point \(Q\) of it that is not on \(L\). Then \(P_2(Q)\ne0\), and \(\lambda=-\dfrac{P_1(Q)}{P_2(Q)}\) gives a member through \(Q\).
\(L\) and \(Q\) fix one plane. So the two planes are the same.
end

One more condition gives \(\lambda\): a point of the plane, a right angle with another plane, a line parallel to it, or a distance.

exq: JM20230406298 | The third condition is a point

exq: JA201500001TG051 | The third condition is a distance

note: The plane that is left out
If the distance condition gives a linear equation and only one value of \(\lambda\), test the plane \(P_2=0\) yourself. It can be the second answer.
end

"The plane \(P_1\) is rotated through a right angle about its line of intersection with \(P_2\)" means: the new plane belongs to the family and is perpendicular to \(P_1\).

exq: JM20230412192 | A rotated plane

## Bisecting planes
A point of a bisecting plane has equal distances from both planes.

thm: Planes that bisect the angles between \(P_1\) and \(P_2\)
\[\frac{a_1x+b_1y+c_1z+d_1}{\sqrt{a_1^2+b_1^2+c_1^2}}=\pm\frac{a_2x+b_2y+c_2z+d_2}{\sqrt{a_2^2+b_2^2+c_2^2}}\]
Write both planes with \(d_1,d_2>0\) first. Then the sign \(+\) gives the bisector of the angle that contains the origin. This is the **acute** angle when \(a_1a_2+b_1b_2+c_1c_2<0\), and the **obtuse** angle when it is \(>0\).
end

proof: the two bisecting planes
A point of a bisecting plane is equally far from both planes. So the two distance expressions have the same absolute value: \(u=\pm v\).
Let \(d_1,d_2>0\). At the origin both expressions are positive. In the angle that contains the origin they keep their signs, so \(u=v\) gives the bisector there.
With \(d_1,d_2>0\) the two normals point from the planes to the side of the origin. The angle between these normals and the angle that contains the origin add up to \(180^\circ\).
So \(\vec n_1\cdot\vec n_2>0\) means: acute angle between the normals, obtuse angle around the origin. For \(\vec n_1\cdot\vec n_2<0\) it is the other way round.
end

The two bisecting planes are perpendicular to each other.

exq: JM20220730228 | The bisector of the acute angle

## Three planes
Three equations \(\vec n_i\cdot\vec r=d_i\) are a system in \(x,y,z\). Let \(D=[\vec n_1\,\vec n_2\,\vec n_3]\).

- \(D\ne0\): the planes meet in exactly one point.
- \(D=0\), no two of them parallel: either they have a common line (infinitely many solutions), or they form a prism (no common point).

\(D=0\): a common line (left) or a prism (right), seen along the lines.

fig: l14c | Three planes with \(D=0\)

exn: BB-26-3-010 | One common point

exq: IIT200804131Q12 | Three planes that form a prism

sum:
- Angle of planes \(=\) angle of normals. Line of intersection: \(\vec n_1\times\vec n_2\).
- Planes through a line: \(P_1+\lambda P_2=0\).
- Bisectors: equal distances. With positive constants the sign \(+\) belongs to the origin.
- Three planes: \(D\ne0\) one point; \(D=0\) line or prism.
end

pyq: JM20220628186 JM20230413196 IIT201204082Q41 JM20230130166

try:
Find the acute angle between \(x+y=1\) and \(y+z=2\). || \(60^\circ\)
For which \(k\) are \(2x-y+kz=1\) and \(x+4y+z=3\) perpendicular? || 2
Find a direction of the line in which \(x+y+z=1\) and \(x-y=0\) meet. || \((1,1,-2)\)
Find the plane through the origin and the line \(x+y+z=1,\ 2x-y=1\). || \(x-2y-z=0\)
In how many points do \(x=1\), \(y=2\) and \(z=3\) meet? || One, \((1,2,3)\)
end

npown:
L1 | Find the angle between the planes \(x=3\) and \(x+y=5\). || \(45^\circ\)
L2 | Find the plane through the line \(x+y=1,\ z=2\) and the point \((1,1,3)\). || \(x+y-z=-1\)
end

# 15 | Line and Plane
tag: adv
> Find the point where a line meets a plane.
> Find the angle between a line and a plane.
> Know when a line is parallel to a plane or lies in it.
> Measure a distance from a plane along a given direction.

start: The sun and the flat ground
At noon the sunlight meets the ground steeply, in the evening almost flat. The angle between a ray and the ground decides the length of every shadow. How do we find it when the ground is a plane and the ray is a line?
end

## The point of intersection
Put the general point \((x_1+a\lambda,y_1+b\lambda,z_1+c\lambda)\) of the line into the equation of the plane. You get one linear equation for \(\lambda\).

exq: JA202400002TG040 | One line after another

## Three positions
Take the line \(\vec r=\vec a+\lambda\vec b\) and the plane \(\vec r\cdot\vec n=d\).

thm: Line and plane
- They meet in one point when \(\vec b\cdot\vec n\ne0\).
- The line is **parallel** to the plane when \(\vec b\cdot\vec n=0\) and \(\vec a\cdot\vec n\ne d\). Then the distance is \(\dfrac{|\vec a\cdot\vec n-d|}{|\vec n|}\).
- The line **lies in** the plane when \(\vec b\cdot\vec n=0\) and \(\vec a\cdot\vec n=d\).
- The line is **perpendicular** to the plane when \(\vec b\) is parallel to \(\vec n\).
end

proof: the four positions
Put \(\vec r=\vec a+\lambda\vec b\) in \(\vec r\cdot\vec n=d\): \(\lambda(\vec b\cdot\vec n)=d-\vec a\cdot\vec n\).
If \(\vec b\cdot\vec n\ne0\), there is exactly one \(\lambda\): one common point.
If \(\vec b\cdot\vec n=0\), the left side is always 0. For \(\vec a\cdot\vec n\ne d\) there is no common point, and all points of the line have the distance of \(\vec a\). For \(\vec a\cdot\vec n=d\) every \(\lambda\) fits: the line lies in the plane.
The line is perpendicular to the plane when its direction is the direction of the normal.
end

thm: Angle between a line and a plane
\[\sin\theta=\frac{|\vec b\cdot\vec n|}{|\vec b||\vec n|}\]
end

proof: \(\sin\theta\), not \(\cos\theta\)
fig: l15a | The angle between a line and a plane
The angle \(\theta\) between a line and a plane is measured between the line and its projection on the plane.
The line, its projection and the normal lie in one plane, and the normal is perpendicular to the projection. So the acute angle between the line and the normal is \(90^\circ-\theta\).
\(\cos(90^\circ-\theta)=\dfrac{|\vec b\cdot\vec n|}{|\vec b||\vec n|}\), and \(\cos(90^\circ-\theta)=\sin\theta\).
end

note: Sine, not cosine
The dot product gives the cosine of the angle between the line and the **normal**. The angle with the plane is the rest up to \(90^\circ\). So here you need \(\sin\theta\).
end

exq: JM201901122P58 | The angle is given

exq: AIEEE200505080P93 | Is the line parallel?

## Distance along a given direction
The distance of a point \(P\) from a plane measured **parallel to a line** with the direction \(\vec m\) is \(PQ\), where \(Q=\vec p+r\vec m\) lies in the plane.

\(PQ\) is measured in the direction of the line. \(PM\) is the perpendicular.

fig: l15b | A distance measured along a line

exq: JM20230124172 | Parallel to a given line

exq: JM20230411291 | Two steps

exn: AL-12M23-O1-29 | A segment between two parallel planes

trick: From the perpendicular distance
If \(\vec m\) makes the angle \(\varphi\) with the normal, then \(PQ=\dfrac{PM}{\cos\varphi}\). In numbers: \(PQ=\dfrac{|\text{value at }P|\cdot|\vec m|}{|\vec m\cdot\vec n|}\).
end

## Planes and lines together
- A plane that contains the line \(\vec a+\lambda\vec b\) and is perpendicular to a plane with the normal \(\vec m\) has the normal \(\vec b\times\vec m\).
- A line that lies in both planes is perpendicular to both normals.
- A line through \(A\) that meets a given line and is parallel to a plane: take the general point \(B\) of the given line and put \(\overrightarrow{AB}\cdot\vec n=0\).

exq: JA20260517106 | A plane through a line, perpendicular to a plane

exn: BB-26-3-007 | Through a point, meeting a line, parallel to a plane

sum:
- Meeting point: general point into the plane.
- \(\sin\theta=\dfrac{|\vec b\cdot\vec n|}{|\vec b||\vec n|}\).
- \(\vec b\cdot\vec n=0\): parallel, or in the plane if one point lies in it.
- Distance along \(\vec m\): \(\dfrac{|\text{value at }P||\vec m|}{|\vec m\cdot\vec n|}\).
end

pyq: JA201900001TG057 JM20230408293 JM20230129198 JM20230413197

try:
Where does the line \(\frac x1=\frac y2=\frac z3\) meet the plane \(x+y+z=12\)? || \((2,4,6)\)
Is the line \(\frac{x-1}2=\frac y1=\frac z{-1}\) parallel to the plane \(x-y+z=5\)? || Yes
Find the angle between the \(z\)-axis and the plane \(x+z=1\). || \(45^\circ\)
Find the distance of the line \(\frac{x-3}{0}=\frac y1=\frac z1\) from the plane \(x=1\). || 2
Find the line through \((1,2,3)\) that is perpendicular to \(2x-y+4z=5\). || \(\frac{x-1}2=\frac{y-2}{-1}=\frac{z-3}4\)
end

npown:
L1 | Where does the \(y\)-axis meet the plane \(2x+3y-z=12\)? || \((0,4,0)\)
L2 | Find the angle between the line \(\frac x1=\frac y1=\frac z0\) and the plane \(x+z=2\). || \(30^\circ\)
L2 | For which \(k\) does the line \(\frac{x-1}2=\frac{y-k}1=\frac z{-1}\) lie in the plane \(x-y+z=3\)? || \(-2\)
L2 | Find the distance of \((1,1,1)\) from the plane \(x+y+z=9\) measured parallel to the \(x\)-axis. || 6
end

# 16 | Tetrahedron, Cube and Sphere
tag: adv
> Find the volume, the heights and the angles of a tetrahedron.
> Work with a plane that cuts a tetrahedron from the axes.
> Use coordinates for cubes and pyramids.
> Use the equation of a sphere and its circle in a plane.

start: Cut the corner of a box
Cut one corner from a cardboard box with a straight cut. The small piece is a tetrahedron. Its volume is always one sixth of a certain box. Which one?
end

## The volume of a tetrahedron

A tetrahedron has 4 corners, 6 edges and 4 faces that are triangles. The box on three edges from one corner has 6 times its volume. Let us see why.

thm: Volume of the tetrahedron \(ABCD\)
\[V=\frac16\left|\overrightarrow{AB}\cdot(\overrightarrow{AC}\times\overrightarrow{AD})\right|\]
- With the corners \(O,(a,0,0),(0,b,0),(0,0,c)\): \(V=\frac{|abc|}6\).
- Centroid: the mean of the four corners.
- Height on a face: \(h=\dfrac{3V}{\text{area of the face}}\).
end

proof: the volume
fig: l16a | The tetrahedron \(OABC\)
The volume of a pyramid is \(\frac13\cdot\)base\(\,\cdot\,\)height. Take the triangle \(ACD\) as the base: its area is \(\frac12|\overrightarrow{AC}\times\overrightarrow{AD}|\).
The height from \(B\) is the projection of \(\overrightarrow{AB}\) on the normal \(\overrightarrow{AC}\times\overrightarrow{AD}\): \(h=\dfrac{|\overrightarrow{AB}\cdot(\overrightarrow{AC}\times\overrightarrow{AD})|}{|\overrightarrow{AC}\times\overrightarrow{AD}|}\).
Multiply: \(V=\frac13\cdot\frac12\,|\overrightarrow{AB}\cdot(\overrightarrow{AC}\times\overrightarrow{AD})|\).
For the corners on the axes the determinant has \(a,b,c\) on its diagonal and 0 elsewhere, so \(V=\dfrac{|abc|}6\).
**Centroid.** The point that divides the join of a corner to the centroid of the opposite face in the ratio \(3:1\) is \(\dfrac{\vec a+\vec b+\vec c+\vec d}4\), the same for all four corners.
end

If three edges at one corner are perpendicular to each other, the four areas satisfy a rule like Pythagoras.

exn: AL-12M23-O1-8 | Three right angles at one corner

exq: JM201901121P71 | The angle between two faces

exq: JA202200001TG042 | Which line can be an edge?

## A plane that cuts the axes
The plane \(\frac xa+\frac yb+\frac zc=1\) moves, but one quantity stays fixed. For the locus of the centroid \((x,y,z)\) of the triangle \(ABC\) put \(a=3x,\ b=3y,\ c=3z\) into the condition. For the centroid of the tetrahedron \(OABC\) put \(4x,4y,4z\).

exq: JM201704091P75 | The locus of a centroid

trick: Distance from the origin and intercepts
The plane with the intercepts \(a,b,c\) has the distance \(p\) from the origin with
\[\frac1{p^2}=\frac1{a^2}+\frac1{b^2}+\frac1{c^2}.\]
end

## Cube and pyramid
Put the figure on the axes. For a cube with the edge \(a\) and one corner at \(O\):

- body diagonals have the length \(a\sqrt3\), face diagonals \(a\sqrt2\);
- the angle between two body diagonals has \(\cos\theta=\frac13\);
- the angle between a body diagonal and an edge has \(\cos\theta=\frac1{\sqrt3}\).

For a pyramid with a square base put the base in the \(xy\)-plane.

fig: l16b | A pyramid on the \(xy\)-plane

exq: JA201600001TG049 | A pyramid on a square

exn: BB-26-1-034 | Diagonals of two faces of a box

## The sphere
def: Sphere
All points at the distance \(r\) from the centre \(C\): \(|\vec r-\vec c|=r\). In coordinates
\[(x-a)^2+(y-b)^2+(z-c)^2=r^2.\]
end

thm: Facts about spheres
- \(x^2+y^2+z^2+2ux+2vy+2wz+d=0\) has the centre \((-u,-v,-w)\) and \(r=\sqrt{u^2+v^2+w^2-d}\).
- With the ends of a diameter: \((x-x_1)(x-x_2)+(y-y_1)(y-y_2)+(z-z_1)(z-z_2)=0\).
- A plane at the distance \(p<r\) from the centre cuts the sphere in a circle with the radius \(\sqrt{r^2-p^2}\). Its centre is the foot of the perpendicular from \(C\).
- The plane touches the sphere when \(p=r\).
end

proof: the four facts
fig: l16c | A plane cuts a sphere
**Centre.** Complete the squares: \((x+u)^2+(y+v)^2+(z+w)^2=u^2+v^2+w^2-d\). Compare with \(CP^2=r^2\).
**Diameter.** For a point \(P\) of the sphere with the diameter \(AB\), the plane \(PAB\) cuts the sphere in a circle with the same diameter. So \(\angle APB=90^\circ\), and \(\overrightarrow{AP}\cdot\overrightarrow{BP}=0\) is the equation.
**Plane section.** Let \(M\) be the foot of the perpendicular from \(C\) to the plane, \(CM=p\). A common point \(P\) has \(MP^2=CP^2-CM^2=r^2-p^2\).
So all common points have the same distance from \(M\): they form a circle with the centre \(M\).
For \(p=r\) this radius is 0: only the point \(M\) is left, and the plane touches the sphere.
end

exq: AIEEE200505080P91 | The circle in a plane

exn: AL-12M23-O2-6 | A point that moves on a closed curve

The vectors to three points that are equally far from each other on such a circle form an equilateral triangle. Together with the centre they give a tetrahedron whose volume you can find.

exq: JA202300001VC058 | Three points on the circle

sum:
- \(V=\frac16|[\overrightarrow{AB}\,\overrightarrow{AC}\,\overrightarrow{AD}]|\), and \(\frac{|abc|}6\) on the axes.
- Centroid of \(ABC\): divide by 3. Centroid of \(OABC\): divide by 4.
- Sphere: centre \((-u,-v,-w)\), \(r^2=u^2+v^2+w^2-d\).
- Circle in a plane: \(\sqrt{r^2-p^2}\).
end

pyq: JM20210317283 JM202207282103 IIT200504101Q09

try:
Find the volume of the tetrahedron that the plane \(\frac x2+\frac y3+\frac z4=1\) cuts from the axes. || 4
Find the centre and the radius of \(x^2+y^2+z^2-2x+4y-4=0\). || \((1,-2,0)\), radius 3
Find the length of a body diagonal of a cube with the edge 5. || \(5\sqrt3\)
A sphere has the radius 5. A plane has the distance 3 from its centre. Find the radius of the circle. || 4
Find the centroid of the tetrahedron \((0,0,0)\), \((4,0,0)\), \((0,8,0)\), \((0,0,12)\). || \((1,2,3)\)
end

own:
L2 | Find the volume of the tetrahedron with the corners \((1,1,1)\), \((2,3,4)\), \((3,1,2)\), \((1,2,5)\). || \(\frac{11}6\)
L2 | Find the values of \(k\) for which the plane \(2x-2y+z=k\) touches the sphere \(x^2+y^2+z^2=9\). || \(\pm9\)
L2 | The volume of a tetrahedron is 10, and one of its faces has the area 15. Find the height on this face. || 2
L3 | Find the volume of the greatest sphere that touches the three coordinate planes and the plane \(x+y+z=3+\sqrt3\) from the inside (first octant). || \(\frac{4\pi}3\)
end

npown:
L1 | Find the radius of the sphere with the centre \((1,2,2)\) through the origin. || 3
L2 | Find the volume of the tetrahedron with the corners \((0,0,0)\), \((1,2,0)\), \((0,1,3)\), \((2,0,1)\). || \(\frac{13}6\)
end

