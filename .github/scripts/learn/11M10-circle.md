cover: l7b
about:
A circle is fixed by two things: its centre and its radius. Almost every question of this chapter is solved by finding these two and comparing one distance with the radius.
You will see the same three ideas again and again: the perpendicular from the centre to a chord, the right angle between a tangent and its radius, and the number \(S_1\) that tells how far a point is from the circle. Draw a figure for every question. It often gives the answer before the algebra does.
end
need:
- The chapter Straight Lines: distance of a point from a line, slope, image of a point
- Completing the square, and the discriminant of a quadratic equation
- From geometry: the perpendicular from the centre bisects a chord; the angle in a semicircle is \(90^\circ\)
end
part: 1-4 | Finding the equation of a circle | Learn to find the centre and the radius from what is given: points, the axes or lines that touch the circle.
part: 5-7 | A point or a line with a circle | Compare one distance with the radius: position of a point, length of a chord, tangents and normals.
part: 8-9 | Chords from a point | Two short equations, \(T=0\) and \(T=S_1\), and what they mean.
part: 10-12 | Two circles, families and paths | How two circles lie, their common tangents and common chord, and locus questions that use the whole chapter.

# 1 | Centre and Radius
> Write the equation of a circle from its centre and radius, and read both from an equation.
> Recognise when a second-degree equation is a circle.
> Use the diameter form and the parametric form.
> Reflect a circle in a line and handle polygons drawn inside a circle.

start: Why is a manhole cover round?
Turn a square cover on its edge and it can fall through its own hole. A round one never can: every width of a circle is the same. All of this comes from one sentence, "the same distance from one point". Let us turn this sentence into an equation.
end

## The definition and the first equation
A circle is a set of points, not a curve that we happen to draw with a compass. The compass only keeps one length fixed, and that is the whole idea.

def: Circle
A **circle** is the set of all points of a plane that are at a fixed distance from a fixed point of that plane. The fixed point is the **centre** and the fixed distance is the **radius**.
end

thm: Centre-radius form
The circle with centre \((h,k)\) and radius \(r\) is
\[(x-h)^2+(y-k)^2=r^2.\]
If the centre is the origin, this becomes \(x^2+y^2=r^2\).
end

proof: \((x-h)^2+(y-k)^2=r^2\)
fig: l1a | The centre \(C\), the radius \(r\) and a point \(P\)
Let \(P(x,y)\) be any point. It lies on the circle exactly when \(CP=r\).
The dashed right triangle has the legs \(|x-h|\) and \(|y-k|\), so \(CP=\sqrt{(x-h)^2+(y-k)^2}\).
So \(\sqrt{(x-h)^2+(y-k)^2}=r\). Both sides are non-negative, so squaring loses nothing and adds nothing: \((x-h)^2+(y-k)^2=r^2\).
For \(h=k=0\) this is \(x^2+y^2=r^2\).
end

exq: NDA20250413086 | Two diameters and the radius

## The general form
Expand the centre-radius form: \(x^2+y^2-2hx-2ky+(h^2+k^2-r^2)=0\). The second-degree part is always \(x^2+y^2\), followed by terms in \(x\) and \(y\) and a constant. It is usual to name the coefficients so that no fractions appear:
\[x^2+y^2+2gx+2fy+c=0.\]

Can we go back from this equation to the centre and the radius? Yes, by completing the squares.

thm: Centre and radius from the general form
For \(x^2+y^2+2gx+2fy+c=0\),
\[\text{centre}=(-g,-f),\qquad r=\sqrt{g^2+f^2-c}.\]
The centre is found by halving the coefficients of \(x\) and \(y\) and changing the signs.
end

proof: the centre and the radius
Start with \(x^2+2gx+y^2+2fy=-c\).
Add \(g^2+f^2\) to both sides: \((x^2+2gx+g^2)+(y^2+2fy+f^2)=g^2+f^2-c\).
So \((x+g)^2+(y+f)^2=g^2+f^2-c\).
Compare with \((x-h)^2+(y-k)^2=r^2\): \(h=-g,\ k=-f\) and \(r^2=g^2+f^2-c\).
end

The number \(g^2+f^2-c\) decides what the equation represents.
- If \(g^2+f^2-c>0\), it is a real circle.
- If \(g^2+f^2-c=0\), it is the single point \((-g,-f)\), called a **point circle**.
- If \(g^2+f^2-c<0\), no real point satisfies the equation.

trick: Halve and change the sign
When the coefficients of \(x^2\) and \(y^2\) are 1, the centre is found without any formula. Take half of the coefficient of \(x\) and half of the coefficient of \(y\), and change both signs. For \(x^2+y^2-6x+4y-12=0\) the centre is \((3,-2)\).
end

note: Make the coefficients of \(x^2\) and \(y^2\) equal to 1 first
The formulas for centre and radius are true only when the coefficients of \(x^2\) and \(y^2\) are both 1. For \(3x^2+3y^2-6x+12y-1=0\), divide by 3 before reading anything.
end

exq: NDA20210418056 | Reading the general form

## When is a second-degree equation a circle?
The general second-degree equation is \(ax^2+2hxy+by^2+2gx+2fy+c=0\). A circle never has an \(xy\) term and its square terms have equal coefficients. So the equation represents a real circle exactly when

- \(a=b\neq0\),
- \(h=0\) (no \(xy\) term),
- \(g^2+f^2-ac>0\).

ex: Finding unknown coefficients
For which values of \(p\) and \(q\) is \((q-2)xy+p x^2+3y^2-6x+12y+3=0\) a circle? Find its radius.
sol:
There must be no \(xy\) term, so \(q=2\). The square terms must have equal coefficients, so \(p=3\).
Divide by 3: \(x^2+y^2-2x+4y+1=0\).
The centre is \((1,-2)\) and \(r=\sqrt{1+4-1}=2\).
The radius is real, so \(p=3,\ q=2\) does give a circle.
end

## Lines that lead to the centre
Many questions hide the centre. Three facts uncover it:

- Every **diameter** passes through the centre.
- Every **normal** passes through the centre, because the normal at a point is perpendicular to the tangent there, and so it lies along the radius.
- The **perpendicular bisector of any chord** passes through the centre.

So two diameters, two normals, or one of each always meet at the centre.

exq: JM20220627191 | A diameter and a rectangle

## The diameter form
Suppose we know the ends \(A(x_1,y_1)\) and \(B(x_2,y_2)\) of a diameter. The angle in a semicircle is a right angle, so for any other point \(P(x,y)\) of the circle, \(PA\perp PB\).

thm: Diameter form
The circle on the segment joining \((x_1,y_1)\) and \((x_2,y_2)\) as diameter is
\[(x-x_1)(x-x_2)+(y-y_1)(y-y_2)=0.\]
end

proof: the diameter form
fig: l1b | \(AB\) is a diameter
Let \(P(x,y)\) be a point of the circle other than \(A\) and \(B\). The angle in a semicircle is a right angle, so \(PA\perp PB\).
If neither line is vertical, the product of the slopes is \(-1\): \(\dfrac{y-y_1}{x-x_1}\cdot\dfrac{y-y_2}{x-x_2}=-1\).
Clear the fractions: \((y-y_1)(y-y_2)=-(x-x_1)(x-x_2)\), which is the result.
If one of the lines is vertical, the other is horizontal, and both products are zero. So the equation is still true. It is also true at \(A\) and at \(B\).
Conversely, a point that satisfies the equation sees \(AB\) at a right angle, so it lies on the circle.
end

This form is very helpful when only the **equations** of the coordinates are known. If \(x_1,x_2\) are the roots of \(x^2+ax+b=0\) and \(y_1,y_2\) are the roots of \(y^2+py+q=0\), then the two products are exactly those quadratics, and the circle is \(x^2+ax+b+y^2+py+q=0\). No root has to be found.

exq: JM20220726281 | Ends of a diameter as roots

## The parametric form
On the circle \((x-h)^2+(y-k)^2=r^2\), let the radius to \(P\) make an angle \(\theta\) with the positive direction of the \(x\)-axis. Then
\[x=h+r\cos\theta,\qquad y=k+r\sin\theta,\qquad 0\le\theta<2\pi.\]
This writes **one** unknown \(\theta\) in place of two unknowns \(x,y\) that are tied by an equation. Use it when a question asks for the greatest or least value of an expression on a circle.

ex: Greatest and least value on a circle
If \(x^2+y^2=4\), find the range of \(3x+4y\).
sol:
Put \(x=2\cos\theta,\ y=2\sin\theta\). Then \(3x+4y=6\cos\theta+8\sin\theta\).
We know that \(a\cos\theta+b\sin\theta\) lies between \(-\sqrt{a^2+b^2}\) and \(\sqrt{a^2+b^2}\). Here \(\sqrt{36+64}=10\).
So \(3x+4y\in[-10,10]\).
end

## The image of a circle in a line
A mirror keeps all lengths. So the image of a circle is a circle with the **same radius**, and its centre is the **image of the old centre**. The image \((x',y')\) of \((x_1,y_1)\) in \(ax+by+c=0\) is given by
\[\frac{x'-x_1}{a}=\frac{y'-y_1}{b}=-\frac{2(ax_1+by_1+c)}{a^2+b^2}.\]

fig: l1c | A circle and its image in a line

exq: JM20220729178 | Image of a circle

## Regular figures inside a circle
For a circle of radius \(R\):

- an inscribed **equilateral triangle** has side \(R\sqrt3\) and area \(\frac{3\sqrt3}{4}R^2\);
- an inscribed **square** has diagonal \(2R\) and side \(R\sqrt2\);
- an inscribed **rectangle** has both diagonals along diameters.

For an equilateral triangle, the centroid, circumcentre and incentre are the same point, and the inradius is \(\frac R2\).

exq: JM201901102P78 | Equilateral triangle in a circle

sum:
- \((x-h)^2+(y-k)^2=r^2\) and \(x^2+y^2+2gx+2fy+c=0\) are the same circle with \((h,k)=(-g,-f)\), \(r^2=g^2+f^2-c\).
- Diameter form: \((x-x_1)(x-x_2)+(y-y_1)(y-y_2)=0\).
- Parametric point: \((h+r\cos\theta,\ k+r\sin\theta)\).
- Diameters, normals and perpendicular bisectors of chords all pass through the centre.
- In a mirror, the centre moves and the radius stays.
end

pyq: JM20240131278 JM201901111P63 JM20250124120

try:
Find the centre and radius of \(4x^2+4y^2-4x+8y-11=0\). || Centre \(\left(\frac12,-1\right)\), radius \(2\)
For what values of \(k\) does \(x^2+y^2+4x-2y+k=0\) represent a real circle? || \(k<5\)
Find the circle whose diameter has the ends \((1,-2)\) and \((5,4)\). || \(x^2+y^2-6x-2y-3=0\)
If \(x^2+y^2-2x=0\), find the greatest value of \(x+y\). || \(1+\sqrt2\)
A square is inscribed in \(x^2+y^2-2x+4y-13=0\). Find its area. || \(36\) square units
end

# 2 | Circle Through Given Points
> Find the circle through three points by two different methods.
> Use a right angle to shorten the work.
> Test whether four points lie on one circle.
> Write all circles that pass through two given points.

start: The broken plate
An archaeologist finds one piece of an old round plate. Only a part of the rim is left. She marks three points on it and finds the full size of the plate. Why are three points enough, and why are two not?
end

## Three conditions fix a circle
The general equation \(x^2+y^2+2gx+2fy+c=0\) has three unknowns \(g,f,c\). So **three independent conditions** are needed to fix a circle. Three points that are not in a line give exactly three conditions, and so exactly one circle passes through them. It is the **circumcircle** of the triangle they form.

If the three points are in a line, no circle passes through them, because a line cuts a circle in at most two points.

fig: l2a | The circle through \(A,B,C\)

## Method 1: put the points in the general equation
Put each point in the general equation. This gives three linear equations in \(g,f,c\). Subtract them in pairs to remove \(c\).

exq: NDA20211114051 | Circle through three points

## Method 2: find the centre first
The centre is equidistant from all three points. Write \(CA^2=CB^2\) and \(CB^2=CC'^2\). The square terms cancel and two linear equations remain. This method is quicker when the question wants only the centre or the radius.

## When the triangle has a right angle
trick: Look for a right angle first
Before you start a long calculation, check the slopes. If the triangle has a right angle, its **hypotenuse is a diameter** of the circle. The diameter form then gives the answer in one line.
end

thm: Circle through the origin and two points on the axes
If a circle passes through \(O(0,0)\), \(A(a,0)\) and \(B(0,b)\), then \(\angle AOB=90^\circ\), so \(AB\) is a diameter and the circle is
\[x^2+y^2-ax-by=0.\]
Its centre is \(\left(\frac a2,\frac b2\right)\) and its radius is \(\frac12\sqrt{a^2+b^2}\).
end

proof: \(AB\) is a diameter
fig: l2b | The circle through \(O\), \(A\) and \(B\)
The axes are perpendicular, so \(\angle AOB=90^\circ\).
A chord that is seen at a right angle from a point of the circle is a diameter. So \(AB\) is a diameter.
Diameter form with \(A(a,0)\) and \(B(0,b)\): \((x-a)(x-0)+(y-0)(y-b)=0\), that is, \(x^2+y^2-ax-by=0\).
The centre is the midpoint of \(AB\), and the radius is half of \(AB=\sqrt{a^2+b^2}\).
end

exn: BB-18-1-025 | A right angle saves time

exq: JM201804151P73 | Two points and a line for the centre

## When are four points concyclic?
Four points are **concyclic** if one circle passes through all of them. The method never changes: find the circle through the three easiest points and put the fourth point in it.

exq: NDA20260412059 | A concyclic condition

Geometry gives a second test. If two lines through a point \(P\) cut a circle at \(A,B\) and at \(C,D\), then \(PA\cdot PB=PC\cdot PD\). So if the lines \(a_1x+b_1y+c_1=0\) and \(a_2x+b_2y+c_2=0\) meet the coordinate axes in four different concyclic points, taking \(P\) as the origin gives
\[\frac{c_1}{a_1}\cdot\frac{c_2}{a_2}=\frac{c_1}{b_1}\cdot\frac{c_2}{b_2}\ \Rightarrow\ a_1a_2=b_1b_2.\]

ex: Two lines and the axes
The lines \(2x+3y=6\) and \(\lambda x+4y=20\) cut the coordinate axes in four different concyclic points. Find \(\lambda\).
sol:
\(a_1a_2=b_1b_2\) gives \(2\lambda=3\times4\), so \(\lambda=6\).
Check: the first line meets the axes at \((3,0),(0,2)\) and the second at \(\left(\frac{10}{3},0\right),(0,5)\). Also \(3\times\frac{10}{3}=10=2\times5\).
end

## All circles through two points

Only two points are not enough to fix a circle. Infinitely many circles pass through \(A(x_1,y_1)\) and \(B(x_2,y_2)\), and one equation contains them all.

thm: Family of circles through two points
\[(x-x_1)(x-x_2)+(y-y_1)(y-y_2)+\lambda\,L=0,\]
where \(L=0\) is the equation of the line \(AB\). Each value of \(\lambda\) gives one circle.
end

proof: every such circle has this equation
Let \(D=0\) be the circle on \(AB\) as diameter and \(L=0\) the line \(AB\). At \(A\) and at \(B\) both \(D\) and \(L\) are zero.
So \(D+\lambda L=0\) is true at \(A\) and at \(B\) for every \(\lambda\). Its square terms are those of \(D\), so it is a circle through \(A\) and \(B\).
Conversely, take a circle through \(A,B\) and a third point \(Q\) of it. \(Q\) is not on the line \(AB\), so \(L(Q)\neq0\), and \(\lambda=-\dfrac{D(Q)}{L(Q)}\) gives a member of the family through \(Q\).
Only one circle passes through \(A,B,Q\). So the two circles are the same.
end

fig: l2c | Three circles of the family

exq: IAT20190606035 | The smallest circle through two points

trick: The smallest circle through two points
Among all circles through \(A\) and \(B\), the one with \(AB\) as diameter has the least radius, because no chord can be longer than the diameter.
end

sum:
- Three non-collinear points fix one circle.
- Check for a right angle first: the hypotenuse is a diameter.
- Circle through \(O,(a,0),(0,b)\): \(x^2+y^2-ax-by=0\).
- Concyclic points: circle through three, then test the fourth.
- Circles through \(A,B\): circle on \(AB\) as diameter \(+\,\lambda\,\)(line \(AB\)) \(=0\).
end

pyq: JM20240127188 JM20250403220 JM20220626195

try:
Find the circle through \((0,0)\), \((4,0)\) and \((0,3)\). || \(x^2+y^2-4x-3y=0\)
Find the centre of the circle through \((5,7)\), \((8,1)\) and \((1,3)\). || \(\left(\frac{29}{6},\frac{19}{6}\right)\)
The points \((1,0)\), \((0,1)\), \((-1,0)\) and \((k,2k)\) are concyclic. Find \(k\). || \(k=\pm\frac1{\sqrt5}\)
Find the circle of least radius through \((2,3)\) and \((-4,5)\). || \(x^2+y^2+2x-8y+7=0\)
end

own:
L2 | Find the circle through \((1,1)\), \((2,-1)\) and \((3,2)\). || \(x^2+y^2-5x-y+4=0\)
L2 | A circle passes through \((1,2)\) and \((3,4)\), and its centre is on the line \(3x+y=9\). Find its equation. || \((x-2)^2+(y-3)^2=2\)
L2 | The points \((0,0)\), \((2,0)\), \((0,4)\) and \((k,k)\), \(k\neq0\), are concyclic. Find \(k\). || \(3\)
L3 | Find the circle that passes through \((1,0)\), \((0,1)\) and \((3,2)\). || \(x^2+y^2-3x-3y+2=0\)
L3 | Find the circumradius of the triangle with vertices \((0,0)\), \((8,0)\) and \((2,4)\). || \(\frac{\sqrt{65}}{2}\)
L3 | The lines \(2x+3y=6\) and \(kx+4y=12\) meet the axes in four different points that are concyclic. Find \(k\). || \(6\)
end

npown:
L1 | Find the radius of the circle which passes through \((0,0)\), \((6,0)\) and \((0,8)\). || \(5\)
L2 | Find the centre of the circle which passes through \((2,0)\), \((0,2)\) and \((4,2)\). || \((2,2)\)
L2 | The points \((0,0)\), \((2,0)\), \((0,4)\) and \((k,k)\), \(k\neq0\), lie on one circle. Find \(k\). || \(3\)
L2 | Find the equation of the circle which passes through \((1,1)\) and \((3,1)\) and has its centre on the line \(y=x+2\). || \((x-2)^2+(y-4)^2=10\)
L3 | A circle of radius \(\sqrt{13}\) passes through \((1,0)\) and \((5,0)\), and its centre lies above the \(x\)-axis. Find the points where it cuts the \(y\)-axis. || \((0,1)\) and \((0,5)\)
end

dppx: IAT20200918041 NDA20220904059 JM20240409174 JM20260124118 JM20210727147 JM20240409175

# 3 | Circles Touching the Axes
> Find the intercepts that a circle cuts on the axes.
> Write the equation of a circle that touches one axis or both.
> Count the points that a circle has in common with the axes.

start: A ball in the corner of a room
Push a football into the corner of a room. It touches both walls. How far is its centre from each wall? You know the answer without measuring. Here the walls are the axes.
end

## Intercepts on the axes
A circle can cut the \(x\)-axis at two points \(A\) and \(B\). The part \(AB\) of the axis is inside the circle. Its length is the **intercept on the \(x\)-axis**. In the same way, if the circle cuts the \(y\)-axis at \(D\) and \(E\), the length \(DE\) is the **intercept on the \(y\)-axis**. So an intercept of a circle is the length of a chord that lies on an axis.

The red chord \(AB\) is the intercept on the \(x\)-axis, and the green chord \(DE\) is the intercept on the \(y\)-axis.

fig: l3int | The two intercepts

thm: Lengths of the intercepts
\[\text{on the }x\text{-axis}=2\sqrt{g^2-c},\qquad \text{on the }y\text{-axis}=2\sqrt{f^2-c}.\]
end

proof: the two lengths
Let the circle be \(x^2+y^2+2gx+2fy+c=0\). Every point of the \(x\)-axis has \(y=0\).
Put \(y=0\): \(x^2+2gx+c=0\). Its roots \(x_1,x_2\) are the \(x\)-coordinates of \(A\) and \(B\), so \(x_1+x_2=-2g\) and \(x_1x_2=c\).
\(AB=|x_1-x_2|=\sqrt{(x_1+x_2)^2-4x_1x_2}=\sqrt{4g^2-4c}=2\sqrt{g^2-c}\).
Every point of the \(y\)-axis has \(x=0\). Put \(x=0\): \(y^2+2fy+c=0\). In the same way \(DE=2\sqrt{f^2-c}\).
end

The same result can be seen in a picture. The distance of the centre from the \(x\)-axis is \(|k|\). Half the chord, this distance and the radius make a right triangle, so half the intercept is \(\sqrt{r^2-k^2}\). You need not remember a formula if you can draw this triangle.

Half the intercept on the \(x\)-axis is \(\sqrt{r^2-k^2}\), and half the intercept on the \(y\)-axis is \(\sqrt{r^2-h^2}\).

fig: l3a | Half a chord, its distance and the radius

The sign of \(g^2-c\) shows how the circle meets the \(x\)-axis:

- \(g^2>c\): it cuts the axis at two points.
- \(g^2=c\): it touches the axis.
- \(g^2<c\): it does not meet the axis.

For the \(y\)-axis, use \(f^2\) in place of \(g^2\).

ex: Both intercepts
Find the lengths cut off by \(x^2+y^2-10x-6y+9=0\) on the axes.
sol:
\(g=-5,\ f=-3,\ c=9\).
On the \(x\)-axis: \(2\sqrt{25-9}=8\).
On the \(y\)-axis: \(2\sqrt{9-9}=0\). The circle touches the \(y\)-axis.
end

## Touching one axis

Here the circle meets an axis in one point only. Then the radius can be read from the centre.

thm: Circles that touch an axis
- Touching the \(x\)-axis: \((x-h)^2+(y-k)^2=k^2\). It touches at \((h,0)\).
- Touching the \(y\)-axis: \((x-h)^2+(y-k)^2=h^2\). It touches at \((0,k)\).
end

proof: the radius is the distance from the axis
fig: l3b | Circles that touch one axis
The radius to the point of contact is perpendicular to the tangent. So \(r\) is the distance of the centre \((h,k)\) from the axis.
The distance from the \(x\)-axis is \(|k|\), so \(r=|k|\) and \(r^2=k^2\). The foot of the perpendicular is \((h,0)\): this is the point of contact.
The distance from the \(y\)-axis is \(|h|\), so \(r^2=h^2\), and the point of contact is \((0,k)\).
end

exq: JM20260406210 | Touching the \(x\)-axis with a given intercept

note: Do not lose a circle
"It touches the \(x\)-axis at a distance of 4 from the origin" means \((4,0)\) **or** \((-4,0)\). The circle can also be above or below the axis. So there may be four circles. Read the words of the question again before you choose a sign.
end

exq: JM20210804113 | Touching an axis and passing through a point

## Touching both axes

A circle in a corner touches both walls. So its centre is equally far from both axes: it is on \(y=x\) or on \(y=-x\).

thm: Circles that touch both axes
\[(x\mp a)^2+(y\mp a)^2=a^2\qquad(a>0).\]
There is one circle of radius \(a\) in each quadrant. In the first quadrant, it is \(x^2+y^2-2ax-2ay+a^2=0\).
end

proof: the four equations
fig: l3c | The four circles of radius \(a\)
The circle touches the \(x\)-axis, so \(r=|k|\). It touches the \(y\)-axis, so \(r=|h|\).
So \(|h|=|k|=r\). Write \(r=a\). Then \(h=\pm a\) and \(k=\pm a\): four choices, one centre in each quadrant.
Put the centre \((\pm a,\pm a)\) and \(r=a\) in the centre-radius form.
In the first quadrant: \((x-a)^2+(y-a)^2=a^2\), that is, \(x^2+y^2-2ax-2ay+a^2=0\).
end

trick: Through a point and touching both axes
Let a circle touch both axes and pass through \((p,q)\) with \(p,q>0\). Its radius \(a\) satisfies
\[a^2-2(p+q)a+p^2+q^2=0.\]
So the two radii have the sum \(2(p+q)\) and the product \(p^2+q^2\). Many questions ask only for these.
end

exq: JM20230412196 | Two circles that touch both axes

## How many points in common with the axes?
A favourite question asks when a circle and the two axes have **exactly three** common points. There are two ways for this to happen:

- The circle touches one axis and cuts the other axis at two points.
- The circle passes through the origin and cuts each axis at one more point. The origin is counted only once.

fig: l3d | Exactly three common points

exq: JA20170000111M10Q11 | Exactly three common points

exq: JM202207271103 | Intercept on the \(x\)-axis

sum:
- Intercepts: \(2\sqrt{g^2-c}\) on the \(x\)-axis and \(2\sqrt{f^2-c}\) on the \(y\)-axis.
- Touching the \(x\)-axis: \(r=|k|\), \(g^2=c\). Touching the \(y\)-axis: \(r=|h|\), \(f^2=c\).
- Touching both axes: \(|h|=|k|=r\).
- Exactly three common points: touch one axis and cut the other, or pass through the origin.
end

pyq: JM20250128117 JM202103162103 JM20260402124

try:
Find the length that \(x^2+y^2-8x+2y+7=0\) cuts off on the \(x\)-axis. || \(6\)
A circle of radius 3 touches both axes in the second quadrant. Write its equation. || \((x+3)^2+(y-3)^2=9\)
Find the circles that touch both axes and pass through \((4,2)\). || \((x-2)^2+(y-2)^2=4\) and \((x-10)^2+(y-10)^2=100\)
A circle touches the \(y\)-axis at \((0,4)\) and cuts off a length of 6 on the \(x\)-axis. Find its radius. || \(5\)
end

own:
L3 | Find the values of \(c\) for which \(x^2+y^2-4x-6y+c=0\) has exactly three points in common with the axes. || \(c=0\) or \(c=4\)
L2 | A circle passes through the origin and cuts off lengths of 6 and 8 on the positive \(x\)-axis and \(y\)-axis. Find its equation. || \(x^2+y^2-6x-8y=0\)
L2 | A circle touches the \(x\)-axis at \((3,0)\) and cuts off a length of 8 on the \(y\)-axis. Find its radius. || \(5\)
L3 | A circle with centre in the first quadrant touches both axes and the line \(3x+4y=12\). Find the possible radii. || \(1\) and \(6\)
L3 | A circle with its centre on \(y=2x\) in the first quadrant touches the \(x\)-axis and cuts off a length of 6 on the \(y\)-axis. Find its radius. || \(2\sqrt3\)
end

npown:
L1 | Find the equation of the circle with centre \((3,-4)\) which touches the \(x\)-axis. || \((x-3)^2+(y+4)^2=16\)
L1 | A circle with centre \((-5,2)\) touches the \(y\)-axis. Find its radius. || \(5\)
L2 | A circle in the first quadrant touches both axes, and its centre lies on the line \(2x+3y=15\). Find its radius. || \(3\)
L2 | Two circles touch both axes and pass through the point \((2,1)\). Find the sum of their radii. || \(6\)
L2 | The circle \(x^2+y^2-6x+ky+9=0\), \(k>0\), touches both axes. Find \(k\). || \(6\)
L2 | A circle touches the \(y\)-axis at \((0,3)\) and cuts off a chord of length \(8\) on the \(x\)-axis. Find its radius. || \(5\)
L3 | A circle touches the \(x\)-axis and cuts off a chord of length \(2\) on the \(y\)-axis. Its centre lies in the first quadrant on the line \(y=2x-1\). Find its radius. || \(\frac53\)
end

# 4 | Circle Touching Given Lines
> Turn the word "touches" into an equation.
> Find circles that touch two or three given lines.
> Write all circles that touch a line at a given point.

start: How wide is the tunnel?
A round pipe just fits between two straight walls. The pipe decides the distance between the walls, and the walls decide the line on which the centre of the pipe must lie. In this lecture lines give us the circle.
end

## The one idea: distance equals radius

The perpendicular distance from the centre to a tangent is the radius. Almost every question of this lecture is solved by writing this fact once, twice or three times.

thm: Condition of tangency
The circle with centre \((h,k)\) and radius \(r\) touches \(ax+by+c=0\) exactly when
\[\frac{|ah+bk+c|}{\sqrt{a^2+b^2}}=r.\]
end

proof: touching means \(d=r\)
fig: l4a | A tangent and the radius
Let \(M\) be the foot of the perpendicular from the centre \(C\) to the line, and \(d=CM\). Every other point \(Q\) of the line has \(CQ>CM\), because \(CQ\) is the hypotenuse of the right triangle \(CMQ\).
If \(d=r\), then \(M\) is on the circle and all other points of the line are outside. The line meets the circle only at \(M\): it is a tangent.
If \(d<r\), the line has the two points at the distance \(\sqrt{r^2-d^2}\) from \(M\) in common with the circle. If \(d>r\), it has none.
So the line is a tangent exactly when \(d=r\). The distance formula gives the condition.
end

exq: JM20240127287 | Touching a line at a known distance from the origin

## Touching two intersecting lines
A point at equal distances from two lines lies on one of the two **bisectors** of the angles between them. So the centre of a circle that touches both lines is on a bisector.

fig: l4b | Circles that touch two lines

For the lines \(a_1x+b_1y+c_1=0\) and \(a_2x+b_2y+c_2=0\) the centres satisfy
\[\frac{a_1x+b_1y+c_1}{\sqrt{a_1^2+b_1^2}}=\pm\frac{a_2x+b_2y+c_2}{\sqrt{a_2^2+b_2^2}}.\]

exq: JM20240405180 | Two tangents parallel to the axes

## Touching two parallel lines

Two walls that face each other are touched by many circles, all of the same size. Their centres are on the line midway between the walls.

thm: Radius from two parallel tangents
If \(ax+by+c_1=0\) and \(ax+by+c_2=0\) both touch a circle, then
\[2r=\frac{|c_1-c_2|}{\sqrt{a^2+b^2}}.\]
end

proof: the distance between the lines is \(2r\)
fig: l4c | Two parallel tangents
The radii to the two points of contact are perpendicular to the parallel lines. So they lie on one line through the centre.
The distance between the tangents is therefore \(r+r=2r\): the segment between the points of contact is a diameter.
The distance between the parallel lines is \(\dfrac{|c_1-c_2|}{\sqrt{a^2+b^2}}\).
end

exq: JM20220625198 | Parallel tangents

note: Two easy mistakes
Make the coefficients of \(x\) and \(y\) equal before you use the formula. Do not forget to halve the distance.
end

## Touching three lines
Three lines that form a triangle are touched by **four** circles: the incircle, which is inside the triangle, and three excircles outside it. For the incircle, the centre is
\[I=\left(\frac{ax_1+bx_2+cx_3}{a+b+c},\ \frac{ay_1+by_2+cy_3}{a+b+c}\right),\]
where \(a,b,c\) are the sides opposite to the vertices \((x_1,y_1),(x_2,y_2),(x_3,y_3)\).

trick: Inradius without the incentre
For every triangle \(r=\dfrac{\text{area}}{\text{half the perimeter}}\).
For a right triangle with legs \(p,q\) and hypotenuse \(h\), it is even shorter: \(r=\dfrac{p+q-h}{2}\).
end

exq: JM20230130168 | Three tangent lines

## All circles that touch a line at a given point
Suppose the circle touches the line \(L=0\) at the point \(P(x_1,y_1)\). The equation \((x-x_1)^2+(y-y_1)^2=0\) is a circle of radius 0 at \(P\). Add \(\lambda L\) to it.

thm: Family of circles that touch \(L=0\) at \((x_1,y_1)\)
\[(x-x_1)^2+(y-y_1)^2+\lambda L=0.\]
end

proof: each of these circles touches \(L=0\) at \(P\)
fig: l4d | Circles that touch \(L=0\) at \(P\)
\((x-x_1)^2+(y-y_1)^2+\lambda L=0\) has equal square terms and no \(xy\) term, so it is a circle. At \(P\) both parts are zero, so it passes through \(P\).
Look for common points with the line. On the line \(L=0\), so a common point satisfies \((x-x_1)^2+(y-y_1)^2=0\).
This gives only \(x=x_1,\ y=y_1\). The line meets the circle at \(P\) alone, so it is the tangent at \(P\).
One more condition (a point, the radius, another line) gives \(\lambda\).
end

exn: AL-11M10-O1-27 | One member of the family

You can solve the same question without the family. The centre is on the normal at \(P\) and on the perpendicular bisector of the chord joining \(P\) to the second point. Choose the way that needs less work.

exq: JM201904101P57 | Touching a line at a given point

sum:
- Tangent: distance from the centre \(=r\).
- Two intersecting tangents: the centre is on an angle bisector.
- Two parallel tangents: the distance between them is \(2r\).
- Touching \(L=0\) at \((x_1,y_1)\): \((x-x_1)^2+(y-y_1)^2+\lambda L=0\).
- The centre, the point of contact and the normal are always in one line.
end

pyq: JM20210317164 JM20230413298 JM20250402124

try:
Find the radius of the circle with centre \((2,1)\) that touches \(5x+12y+4=0\). || \(2\)
The lines \(x-y+3=0\) and \(x-y-1=0\) touch a circle. Find its area. || \(2\pi\)
Find the circle that touches \(x-y=0\) at the origin and passes through \((2,0)\). || \(x^2+y^2-2x+2y=0\)
Find the inradius of the triangle formed by the axes and \(5x+12y=60\). || \(2\)
end

own:
L1 | Find the circle with centre \((1,-2)\) that touches \(3x-4y+4=0\). || \((x-1)^2+(y+2)^2=9\)
L2 | The lines \(3x-4y+4=0\) and \(6x-8y-7=0\) are tangents to the same circle. Find its radius. || \(\frac34\)
L2 | A circle touches \(x+y=2\) at \((1,1)\) and its centre is on \(2x+y=6\). Find its radius. || \(\sqrt2\)
L2 | Find the incircle of the triangle formed by the axes and \(4x+3y=24\). || \((x-2)^2+(y-2)^2=4\)
L3 | A circle touches \(3x+4y=1\) and \(4x-3y=7\), and its centre is on \(x-2y=3\). Find the possible radii. || \(\frac25\) and \(\frac2{15}\)
L2 | Find the centres of the circles of radius 5 that touch \(3x+4y=16\) at \((4,1)\). || \((7,5)\) and \((1,-3)\)
L2 | The line \(3x+4y=k\) touches the circle \(x^2+y^2=10x\). Find \(k\). || \(40\) or \(-10\)
L2 | A circle with centre \((2,k)\), \(k>0\), touches the \(x\)-axis and the line \(3x-4y=0\). Find its radius. || \(\frac23\)
L2 | The sides of a triangle are 13, 14 and 15. Find the area of its incircle. || \(16\pi\)
L3 | Find the circle that touches the line \(y=x\) at \((1,1)\) and passes through \((3,1)\). || \(x^2+y^2-4x+2=0\)
end

# 5 | Position of a Point
> Decide whether a point is inside, on or outside a circle without a drawing.
> Find the greatest and least distances from a point to a circle.
> Use the power of a point.

start: Inside the network or outside?
A mobile tower covers every place up to 5 km around it. Your phone has to know only one thing: is it inside the circle, on its edge or outside? One number answers this, without any square root.
end

## One number tells the position
A point is inside, on or outside a circle when its distance from the centre is less than, equal to or greater than the radius. We can test this without a square root. For
\[S\equiv x^2+y^2+2gx+2fy+c,\]
let \(S_1\) be the value of \(S\) at \(P(x_1,y_1)\):
\[S_1=x_1^2+y_1^2+2gx_1+2fy_1+c.\]

thm: Position of a point
The point \((x_1,y_1)\) is
- **outside** the circle if \(S_1>0\),
- **on** the circle if \(S_1=0\),
- **inside** the circle if \(S_1<0\).
end

proof: \(S_1=CP^2-r^2\)
The centre is \(C(-g,-f)\) and \(r^2=g^2+f^2-c\).
\(CP^2=(x_1+g)^2+(y_1+f)^2=x_1^2+y_1^2+2gx_1+2fy_1+g^2+f^2\).
Subtract \(r^2\): \(CP^2-r^2=x_1^2+y_1^2+2gx_1+2fy_1+c=S_1\).
So \(S_1>0\) means \(CP>r\) (outside), \(S_1=0\) means \(CP=r\) (on the circle), and \(S_1<0\) means \(CP<r\) (inside).
end

\(S_1=CP^2-r^2\) is negative inside the circle, zero on it and positive outside it.

fig: l5a | The sign of \(S_1\)

note: Check the coefficient first
\(S_1=CP^2-r^2\) needs the coefficients of \(x^2\) and \(y^2\) to be 1. A positive common factor does not change the sign of \(S_1\), but it changes its value.
end

exn: AL-11M10-O1-17 | Three points

exn: AL-11M10-O4-2 | A range for a parameter

## The nearest and the farthest point

You stand near a round lake. Which point of its edge is nearest to you, and which is farthest? Both are on the line from you through the centre.

thm: Greatest and least distance from a point to a circle
\[PQ_{\max}=CP+r,\qquad PQ_{\min}=|CP-r|.\]
end

proof: the greatest and the least distance
fig: l5b | The nearest point \(A\) and the farthest point \(B\)
Let the line \(PC\) meet the circle at \(A\) and \(B\), and let \(Q\) be any point of the circle. So \(CQ=r\).
In triangle \(PCQ\): \(PQ\le CP+CQ=CP+r\). Equality holds when \(C\) is between \(P\) and \(Q\), that is, at \(B\).
Also \(PQ\ge|CP-CQ|=|CP-r|\). Equality holds at \(A\), the point of the circle on the ray \(CP\).
end

The formula works inside and outside. From a point inside the circle, the least distance is \(r-CP\).

trick: \(x^2+y^2\) is a squared distance
For a point \((x,y)\) of a circle, \(x^2+y^2\) is the square of its distance from the origin. So its greatest value is \((OC+r)^2\) and its least value is \((OC-r)^2\).
end

exq: AIEEE200205190Q56 | Greatest distance from a circle

exn: BB-18-5-011 | The nearest point itself

An expression such as \((x-a)^2+(y-b)^2\) is only the square of the distance from \((a,b)\). When you see it with a circle, use this result and not calculus.

exq: JM201704081P82 | Greatest value of a squared distance

## The power of a point
Draw any line through \(P\) that cuts the circle at \(A\) and \(B\). The product \(PA\cdot PB\) does not depend on the line. Let us prove it. A point of the line at a directed distance \(t\) from \(P\) is \((x_1+t\cos\theta,\ y_1+t\sin\theta)\). Put it in \(S=0\):
\[t^2+2t\big[(x_1+g)\cos\theta+(y_1+f)\sin\theta\big]+S_1=0.\]
The product of the roots is \(S_1\), and \(\theta\) is not in it.

def: Power of a point
The number \(S_1=CP^2-r^2\) is the **power** of \(P\) with respect to the circle. - \(S_1>0\): \(P\) is outside the circle.
- \(S_1=0\): \(P\) is on the circle.
- \(S_1<0\): \(P\) is inside the circle.

For every line through \(P\) that cuts the circle at \(A\) and \(B\), \(PA\cdot PB=|S_1|\).
end

fig: l5c | Lines through \(P\) that meet the circle

ex: Power of a point
A line through \(P(5,3)\) cuts \(x^2+y^2=9\) at \(A\) and \(B\). If \(PA=4\), where \(A\) is nearer to \(P\), find the length of the chord \(AB\).
sol:
\(PA\cdot PB=S_1=25+9-9=25\).
So \(PB=\frac{25}{4}\) and \(AB=PB-PA=\frac94\).
end

## Points in a region
The inequality \(S\le0\) describes a disc. Questions often join a disc with a half-plane. Draw both and treat each inequality separately. To count the points with integer coordinates in a disc, go through the possible values of \(x\) one by one.

exq: JM202108272101 | Counting integer points

sum:
- \(S_1=CP^2-r^2\): negative inside, zero on, positive outside.
- Greatest distance \(CP+r\), least distance \(|CP-r|\).
- \(PA\cdot PB=|S_1|\) for every secant through \(P\).
- \((x-a)^2+(y-b)^2\) is the square of a distance.
end

pyq: JM20260405110 JM202304061104 JM20210722282

try:
Is \((2,3)\) inside or outside \(2x^2+2y^2-4x+6y-9=0\)? || Outside
Find the least distance of \((1,1)\) from \(x^2+y^2=18\). || \(2\sqrt2\)
For which values of \(k\) is \((k,2)\) inside \(x^2+y^2-2x-4y-4=0\)? || \(-2<k<4\)
A chord through \((1,1)\) of \(x^2+y^2=11\) is divided by this point into parts, one of which is 2. Find the other part. || \(\frac92\)
end

own:
L2 | Find the greatest and the least distance of \((7,9)\) from the circle \(x^2+y^2-2x-2y-7=0\). || \(13\) and \(7\)
L2 | Find the greatest and the least value of \(x^2+y^2\) for the points of \(x^2+y^2-6x-8y+16=0\). || \(64\) and \(4\)
L2 | A line through \(P(2,3)\) cuts \(x^2+y^2-2x-4y-20=0\) at \(A\) and \(B\). Find \(PA\cdot PB\). || \(23\)
L2 | For which values of \(k\) is the point \((k,k+1)\) inside \(x^2+y^2=25\)? || \(-4<k<3\)
L2 | How many points with integer coordinates satisfy \(x^2+y^2\le5\) and \(x+y>0\)? || \(9\)
L3 | If \(x^2+y^2=1\), find the greatest value of \(x^2+y^2-6x-8y+25\). || \(36\)
L3 | For which values of \(k\) is \(x^2+y^2-4x+6y+k=0\) a real circle with the point \((1,2)\) outside it? || \(-13<k<13\)
L3 | Find the greatest value of \(3x+4y\) for the points of \(x^2+y^2-2x-4y-20=0\). || \(36\)
end

dppx: JM20210317163 JM20240405180 JM20260405211 JM20200904293

# 6 | Line and Circle
> Decide whether a line cuts, touches or misses a circle.
> Find the length of a chord.
> Use the perpendicular from the centre to the chord.

start: The sun and the horizon
Watch the sun set over the sea. First it stands above the line of the horizon, then it just touches it, then the line cuts it. These are the only three positions of a line and a circle. What decides which one we see?
end

## Three possible positions
Let \(d\) be the perpendicular distance from the centre to the line. Compare \(d\) with \(r\).

thm: Line and circle
- \(d<r\): the line cuts the circle at two points and is a **secant**.
- \(d=r\): the line touches the circle and is a **tangent**.
- \(d>r\): the line does not meet the circle.
end

proof: the three cases
fig: l6a | Secant, tangent, no common point
Let \(M\) be the foot of the perpendicular from \(C\) to the line, so \(CM=d\). A point \(Q\) of the line with \(MQ=t\) has \(CQ^2=d^2+t^2\).
\(Q\) is on the circle when \(d^2+t^2=r^2\), that is, \(t^2=r^2-d^2\).
\(d<r\): \(t=\pm\sqrt{r^2-d^2}\), two points. \(d=r\): \(t=0\), only \(M\). \(d>r\): \(t^2\) would be negative, so there is no point.
end

There is an algebraic way as well. Put \(y=mx+c\) in the equation of the circle. A quadratic in \(x\) results, and its discriminant is positive, zero or negative in the three cases. For most questions the distance is much quicker. Use the quadratic when you need the points themselves, or the sum or product of their coordinates.

exq: JM20200902197 | Counting integers

## The length of a chord

Half a chord, its distance from the centre and the radius always form a right triangle.

thm: Length of a chord
\[AB=2\sqrt{r^2-d^2}.\]
end

proof: \(AB=2\sqrt{r^2-d^2}\)
fig: l6b | A chord and its midpoint \(M\)
Draw \(CM\perp AB\). The right triangles \(CMA\) and \(CMB\) have the same hypotenuse \(r\) and the common side \(CM\), so they are congruent and \(AM=MB\).
Pythagoras in triangle \(CMA\): \(AM^2=CA^2-CM^2=r^2-d^2\).
So \(AB=2AM=2\sqrt{r^2-d^2}\).
end

trick: Shortest and longest chord through a point
Let \(P\) be inside the circle. The longest chord through \(P\) is the diameter, \(2r\). The shortest one is perpendicular to \(CP\), and its length is \(2\sqrt{r^2-CP^2}\).
end

exq: JM202206242100 | A chord of length 2

ex: Finding a line from its chord
Find the lines through \((1,3)\) that cut off a chord of length 6 on \(x^2+y^2=10\).
sol:
\(d^2=r^2-3^2=1\), so \(d=1\).
The line \(x=1\) is at a distance 1 from the origin, so it is one answer.
For \(y-3=m(x-1)\): \(\frac{|3-m|}{\sqrt{1+m^2}}=1\), so \(9-6m+m^2=1+m^2\) and \(m=\frac43\).
The other line is \(4x-3y+5=0\).
end

note: The vertical line
When a quadratic in \(m\) turns out to be linear, one slope is missing. It belongs to the vertical line, so always test \(x=\) constant separately.
end

From \(AB=2\sqrt{r^2-d^2}\) we can read more:

- Equal chords are at equal distances from the centre.
- A chord nearer to the centre is longer. The longest chord is a diameter.
- Of all chords through a point \(P\) inside the circle, the shortest one is perpendicular to \(CP\), because then \(d\) has its greatest value \(CP\).

exn: BB-18-1-044 | The shortest chord through a point

## The angle that a chord subtends
Let the chord \(AB\) subtend an angle \(2\alpha\) at the centre. In the right triangle \(CMA\),
\[d=r\cos\alpha,\qquad AB=2r\sin\alpha.\]
At any point of the major arc, the chord subtends the angle \(\alpha\), half the angle at the centre. Remember the two common cases: a chord equal to the radius subtends \(60^\circ\) at the centre, and a chord of length \(r\sqrt2\) subtends \(90^\circ\).

exq: IIT201004112Q26 | Angles of two parallel chords

## A diameter of one circle as a chord of another
Suppose a diameter of a circle with centre \(C_1\) and radius \(r_1\) is a chord of a bigger circle with centre \(C_2\) and radius \(r_2\). Then \(C_1\) is the midpoint of that chord, so \(C_1C_2\) is perpendicular to it.

fig: l6c | A diameter as a chord of another circle

\[r_2^2=r_1^2+C_1C_2^2.\]

exq: JM20240131187 | Diameter as a chord

## Distances from a line to a circle
If a line does not meet the circle, the least distance between a point of the circle and the line is \(d-r\) and the greatest is \(d+r\).

exq: JM202108311102 | A line between two circles

sum:
- Compare \(d\) with \(r\): cut, touch or miss.
- Chord length \(2\sqrt{r^2-d^2}\).
- Shortest chord through \(P\): perpendicular to \(CP\), length \(2\sqrt{r^2-CP^2}\).
- Angle \(2\alpha\) at the centre: \(d=r\cos\alpha\), chord \(=2r\sin\alpha\).
- Diameter of one circle as a chord of another: \(r_2^2=r_1^2+C_1C_2^2\).
end

pyq: JM20210224190 JM20240404294 JA20190000111M10Q03

try:
Find the length of the chord that \(3x-4y=5\) cuts off on \(x^2+y^2=10\). || \(6\)
For which values of \(c\) does \(y=x+c\) not meet \(x^2+y^2=2\)? || \(c>2\) or \(c<-2\)
Find the shortest chord of \(x^2+y^2=25\) through \((3,0)\). || \(8\)
A chord of \(x^2+y^2=16\) subtends \(120^\circ\) at the centre. Find its length. || \(4\sqrt3\)
end
# 7 | Tangents and Normals
tag: adv
> Write the tangent at a point, and the tangents with a given slope.
> Find the tangents from an outside point and their length.
> Write the normal and use the fact that it passes through the centre.

start: Which way does the stone fly?
Whirl a stone on a string and let it go. It does not fly away from the centre, and it does not go on along the circle. It leaves along the **tangent**, at a right angle to the string.
end

## The tangent at a point

Let \(P(x_1,y_1)\) be on \(x^2+y^2+2gx+2fy+c=0\). The tangent at \(P\) is the line through \(P\) at a right angle to the radius.

thm: Tangent at \((x_1,y_1)\)
\[xx_1+yy_1+g(x+x_1)+f(y+y_1)+c=0.\]
For \(x^2+y^2=a^2\), it is \(xx_1+yy_1=a^2\).
In short, the tangent is \(T=0\).

To get \(T\), replace:
- \(x^2\) by \(xx_1\) and \(y^2\) by \(yy_1\);
- \(2x\) by \(x+x_1\) and \(2y\) by \(y+y_1\).
end

proof: the equation of the tangent
fig: l7a | The tangent and the normal at \(P\)
The centre is \(C(-g,-f)\), so the slope of \(CP\) is \(\dfrac{y_1+f}{x_1+g}\). The tangent at \(P\) is perpendicular to \(CP\).
So it is \(y-y_1=-\dfrac{x_1+g}{y_1+f}(x-x_1)\), that is, \((x-x_1)(x_1+g)+(y-y_1)(y_1+f)=0\).
Multiply out: \(xx_1+yy_1+gx+fy=x_1^2+y_1^2+gx_1+fy_1\).
Add \(gx_1+fy_1+c\) to both sides. The right side becomes \(x_1^2+y_1^2+2gx_1+2fy_1+c\), which is 0 because \(P\) is on the circle.
So \(xx_1+yy_1+g(x+x_1)+f(y+y_1)+c=0\).
end

exq: JM201604101P77 | Tangent at a point

On \(x^2+y^2=a^2\), the tangent at the point \((a\cos\theta,a\sin\theta)\) is \(x\cos\theta+y\sin\theta=a\). It meets the axes at \((a\sec\theta,0)\) and \((0,a\operatorname{cosec}\theta)\). This form is good for questions about the intercepts of a tangent.

exq: JM201504101P26 | Least area with an axis

## Tangents with a given slope

Only the direction is given here. The position follows from \(d=r\).

thm: Slope form
The tangents of slope \(m\) to \(x^2+y^2=a^2\) are
\[y=mx\pm a\sqrt{1+m^2}.\]
For \((x-h)^2+(y-k)^2=a^2\), they are \(y-k=m(x-h)\pm a\sqrt{1+m^2}\).
end

proof: \(k=\pm a\sqrt{1+m^2}\)
Write the line as \(mx-y+k=0\). Its distance from the centre \((0,0)\) is \(\dfrac{|k|}{\sqrt{1+m^2}}\).
It is a tangent exactly when this distance is \(a\): \(|k|=a\sqrt{1+m^2}\).
So \(k=\pm a\sqrt{1+m^2}\).
For the centre \((h,k)\) shift the origin: put \(x-h\) for \(x\) and \(y-k\) for \(y\).
end

For each slope there are **two** parallel tangents, one on each side of the centre.

exq: AIEEE200205190Q57 | Tangent with equal intercepts

## Tangents from an outside point
Two tangents can be drawn from a point outside the circle. To find them, write the line through the point with an unknown slope \(m\) and use the condition \(d=r\).

ex: Two tangents from a point
Find the tangents from \((5,0)\) to \(x^2+y^2=9\).
sol:
Line: \(y=m(x-5)\), so \(mx-y-5m=0\).
\(\frac{|5m|}{\sqrt{1+m^2}}=3\) gives \(25m^2=9+9m^2\) and \(m=\pm\frac34\).
The tangents are \(3x-4y=15\) and \(3x+4y=15\).
end

## The length of a tangent

The length of a tangent needs neither the point of contact nor the equation of the tangent.

thm: Length of the tangent
\[PT=\sqrt{S_1}=\sqrt{x_1^2+y_1^2+2gx_1+2fy_1+c}.\]
end

proof: \(PT=\sqrt{S_1}\)
fig: l7b | The two tangents from \(P\)
Let the tangent from \(P\) touch the circle at \(T\) (in the figure at \(A\) and at \(B\)). The radius \(CT\) is perpendicular to \(PT\).
Pythagoras in triangle \(CTP\): \(PT^2=CP^2-CT^2=CP^2-r^2\).
We know from the lecture Position of a Point that \(CP^2-r^2=S_1\). So \(PT=\sqrt{S_1}\).
end

The figure shows more. The right triangles \(PAC\) and \(PBC\) are congruent, so the two tangents are equal and \(PC\) bisects the angle between them. If the angle between the tangents is \(2\theta\),
\[\sin\theta=\frac{r}{CP},\qquad\tan\theta=\frac{r}{\sqrt{S_1}}.\]

exq: IIT200704081Q55 | Perpendicular tangents

ex: Equal tangents
Find the point on the \(x\)-axis from which the tangents to \(x^2+y^2=4\) and \(x^2+y^2-12x+32=0\) are equal, and their length.
sol:
Let the point be \((t,0)\). Equal lengths mean equal values of \(S_1\):
\(t^2-4=t^2-12t+32\), so \(t=3\).
The point is \((3,0)\) and the length is \(\sqrt{9-4}=\sqrt5\).
end

## The normal
def: Normal
The **normal** to a curve at a point is the line through that point perpendicular to the tangent there. For a circle, the normal at every point passes through the centre.
end

So the normal at \(P(x_1,y_1)\) is simply the line \(CP\):
\[\frac{x-x_1}{x_1+g}=\frac{y-y_1}{y_1+f}.\]
A line \(ax+by+c=0\) is a normal to a circle exactly when the centre satisfies it.

exq: JM201904082P61 | Triangle formed by a tangent and a normal

## The two tests for a tangent, side by side
trick: Which form should I use?
- The point of contact is known: use \(T=0\).
- The slope is known, or the line is parallel or perpendicular to a given line: use the slope form.
- The tangent passes through an outside point: use \(d=r\) with unknown slope, and test the vertical line.
- Only the length is asked: use \(\sqrt{S_1}\).
end

sum:
- Tangent at \((x_1,y_1)\): \(T=0\).
- Slope form: \(y=mx\pm a\sqrt{1+m^2}\).
- Length of the tangent: \(\sqrt{S_1}\).
- Angle \(2\theta\) between the tangents: \(\sin\theta=\frac r{CP}\).
- Every normal passes through the centre.
end

pyq: JM201804152P71 JM20210317286 JM201704091P82

try:
Find the tangent to \(x^2+y^2=13\) at \((2,-3)\). || \(2x-3y=13\)
Find the length of the tangent from \((3,4)\) to \(x^2+y^2-2x+2y-11=0\). || \(4\)
Find the tangents to \(x^2+y^2=5\) of slope 2. || \(y=2x\pm5\)
Find \(k\) if \(3x-y+k=0\) is a normal to \(x^2+y^2-4x+6y+4=0\). || \(k=-9\)
end

own:
L2 | Find the tangent to \(x^2+y^2-4x+2y-20=0\) at \((5,3)\). || \(3x+4y=27\)
L2 | Find the tangents to \(x^2+y^2-2x-4y-4=0\) that are parallel to \(3x-4y=1\). || \(3x-4y+20=0\) and \(3x-4y-10=0\)
L2 | Tangents are drawn from \((7,1)\) to \(x^2+y^2=25\). Find the angle between them. || \(90^\circ\)
L3 | A tangent to \(x^2+y^2=9\) meets the positive axes at \(A\) and \(B\). Find the least area of triangle \(OAB\). || \(9\)
L3 | The tangent and the normal to \(x^2+y^2=25\) at \(P(3,4)\) meet the \(x\)-axis at \(A\) and \(O\). Find the area of triangle \(OPA\). || \(\frac{50}{3}\)
L3 | Find the tangents from \((7,1)\) to \(x^2+y^2=25\). || \(3x+4y=25\) and \(4x-3y=25\)
L2 | Find the normal to \(x^2+y^2-4x+6y-12=0\) at \((5,1)\). || \(4x-3y=17\)
L2 | Find the length of the tangent from \((5,1)\) to \(x^2+y^2+6x-4y-3=0\). || \(7\)
end

# 9 | Chord of Contact
tag: adv
> Write the chord of contact of a point without finding the points of contact.
> Find its length and the area of the triangle that it forms with the tangents.
> Write the pair of tangents and the director circle.

start: How much of the Earth can an astronaut see?
From a spaceship the lines of sight touch the Earth. The points where they touch form the horizon. In the plane, the two lines of sight from \(P\) touch the circle at two points, and the line that joins them is the topic of this lecture.
end

## What it is
Two tangents from an outside point \(P\) touch the circle at \(A\) and \(B\). The line \(AB\) is called the chord of contact of \(P\).

Can we write the equation of \(AB\) without finding \(A\) and \(B\)?

def: Chord of contact
The **chord of contact** of an outside point \(P\) is the chord that joins the points of contact of the two tangents from \(P\).
end

thm: Equation of the chord of contact
For the point \((x_1,y_1)\) **outside** the circle, the chord of contact is
\[T=0,\quad\text{that is,}\quad xx_1+yy_1+g(x+x_1)+f(y+y_1)+c=0.\]
end

proof: the line \(AB\) is \(T=0\)
fig: l9a | The chord of contact of \(P\)
Take the circle \(x^2+y^2=a^2\) and let the points of contact be \(A(x',y')\) and \(B(x'',y'')\).
The tangent at \(A\) is \(xx'+yy'=a^2\). It passes through \(P(x_1,y_1)\), so \(x_1x'+y_1y'=a^2\).
In the same way \(x_1x''+y_1y''=a^2\).
Read these two lines again: both \(A\) and \(B\) satisfy the equation \(xx_1+yy_1=a^2\). It is a line, and only one line passes through \(A\) and \(B\). So this is the line \(AB\).
For the general circle use its tangent equation in the same way. The result is \(T=0\).
end

note: The same expression, two meanings
\(T=0\) is the **tangent** when the point is on the circle, and the **chord of contact** when the point is outside it. First test the point with \(S_1\).
end

exn: AL-11M10-DY5-1 | Writing the chord of contact

exq: JM202301292100 | Going backwards

## Lengths and areas

thm: Results for the tangents from \(P\)
\[AB=\frac{2Lr}{\sqrt{L^2+r^2}},\qquad \text{area of }PAB=\frac{rL^3}{L^2+r^2},\qquad \tan\theta=\frac rL,\]
where \(2\theta\) is the angle between the tangents. The area of the quadrilateral \(PACB\) is \(rL\).
end

proof: the three results
fig: l9b | Half the chord is an altitude
Let \(L=PA=\sqrt{S_1}\). Triangle \(CAP\) has a right angle at \(A\), so \(CP=\sqrt{L^2+r^2}\).
\(AM\) is the altitude to the hypotenuse. The area in two ways: \(\frac12AM\cdot CP=\frac12L\,r\), so \(AM=\dfrac{Lr}{\sqrt{L^2+r^2}}\) and \(AB=2AM\).
In triangle \(AMP\): \(PM=\sqrt{L^2-AM^2}=\dfrac{L^2}{\sqrt{L^2+r^2}}\).
Area of \(PAB=\frac12\,AB\cdot PM=\dfrac{Lr}{\sqrt{L^2+r^2}}\cdot\dfrac{L^2}{\sqrt{L^2+r^2}}=\dfrac{rL^3}{L^2+r^2}\).
\(\angle APC=\theta\), so \(\tan\theta=\dfrac{CA}{PA}=\dfrac rL\). The quadrilateral \(PACB\) is two triangles of area \(\frac12rL\).
end

trick: Two angles to know by heart
- The tangents from \(P\) are at \(90^\circ\): \(CAPB\) is a square and \(CP=r\sqrt2\).
- The tangents from \(P\) are at \(60^\circ\): \(PAB\) is an equilateral triangle and \(CP=2r\).
end

exq: JM202001072101 | Length of the chord of contact
exq: JM202304062102 | Area of the triangle

## The circle through \(P,A,B\)

Draw the circle through \(P\) and the two points of contact. It always passes through one more special point.

thm: Circumcircle of triangle \(PAB\)
The circle through \(P\) and the two points of contact has \(CP\) as a diameter, so it passes through the centre \(C\) as well. Its radius is \(\frac{CP}{2}\).
end

proof: \(CP\) is a diameter of this circle
fig: l9c | The circle on \(CP\) as diameter
A radius is perpendicular to the tangent at its end. So \(\angle CAP=90^\circ\) and \(\angle CBP=90^\circ\).
All points that see the segment \(CP\) at a right angle lie on the circle with \(CP\) as diameter. So \(A\) and \(B\) are on it, and \(C\) and \(P\) are its ends.
Only one circle passes through \(P,A,B\). So it is the circumcircle, and its radius is \(\dfrac{CP}{2}\).
end

exq: IIT200904121Q22 | Circumcircle of the triangle

## The pair of tangents in one equation
Sometimes we need both tangents in one equation, for example to find the angle between them.

thm: Pair of tangents
The combined equation of the tangents from \((x_1,y_1)\) to \(S=0\) is
\[S\,S_1=T^2.\]
end

proof: \(S\,S_1=T^2\)
Take \(S\equiv x^2+y^2-a^2\) and let \(Q(x,y)\) be any point of a tangent from \(P(x_1,y_1)\). The line \(PQ\) touches the circle.
The point that divides \(PQ\) in the ratio \(k:1\) is \(\left(\dfrac{kx+x_1}{k+1},\dfrac{ky+y_1}{k+1}\right)\). It is on the circle when \((kx+x_1)^2+(ky+y_1)^2=a^2(k+1)^2\).
Collect powers of \(k\): \(k^2(x^2+y^2-a^2)+2k(xx_1+yy_1-a^2)+(x_1^2+y_1^2-a^2)=0\), that is, \(S\,k^2+2T\,k+S_1=0\).
The line touches the circle, so the two values of \(k\) are equal: \((2T)^2=4\,S\,S_1\). So \(T^2=S\,S_1\).
Every circle can be moved to the origin, so the result holds in general.
end

exn: AL-11M10-O1-26 | Pair of tangents

## The director circle

From where do we see a circle at a right angle? Walk around it and keep the two tangents perpendicular.

thm: Director circle
The locus of the points from which the two tangents to a circle are perpendicular is a circle with the same centre and radius \(r\sqrt2\). For \(x^2+y^2=a^2\), it is \(x^2+y^2=2a^2\).
end

proof: the locus is a circle of radius \(r\sqrt2\)
fig: l9d | The director circle
Let the tangents from \(P\) touch the circle at \(A\) and \(B\) with \(\angle APB=90^\circ\). The angles at \(A\) and \(B\) are right angles too.
So \(PACB\) is a rectangle, and \(CA=CB=r\) makes it a square of side \(r\).
Its diagonal is \(CP=r\sqrt2\). This is constant, so \(P\) is on the circle with centre \(C\) and radius \(r\sqrt2\).
Conversely, if \(CP=r\sqrt2\), then \(\sin\angle APC=\dfrac{r}{r\sqrt2}=\dfrac{1}{\sqrt2}\). So \(\angle APC=45^\circ\) and \(\angle APB=90^\circ\).
end

ex: Points on a line
Find the points of \(y=x+2\) from which perpendicular tangents can be drawn to \(x^2+y^2=5\).
sol:
The director circle is \(x^2+y^2=10\).
\(x^2+(x+2)^2=10\) gives \(x^2+2x-3=0\), so \(x=1\) or \(x=-3\).
The points are \((1,3)\) and \((-3,-1)\).
end

sum:
- Chord of contact of an outside point: \(T=0\).
- \(AB=\frac{2Lr}{\sqrt{L^2+r^2}}\), area of \(PAB=\frac{rL^3}{L^2+r^2}\) with \(L=\sqrt{S_1}\).
- The circle through \(P,A,B\) has \(CP\) as diameter.
- Pair of tangents: \(SS_1=T^2\).
- Director circle: same centre, radius \(r\sqrt2\).
end

pyq: JM20230408298 JM202207282107 JM202108312100

try:
Find the chord of contact of \((3,5)\) with respect to \(x^2+y^2=17\). || \(3x+5y=17\)
Find the length of the chord of contact of \((0,13)\) with respect to \(x^2+y^2=25\). || \(\frac{120}{13}\)
The chord of contact of \(P\) with respect to \(x^2+y^2=8\) is \(x-y=2\). Find \(P\). || \((4,-4)\)
Write the director circle of \((x-1)^2+(y-2)^2=8\). || \((x-1)^2+(y-2)^2=16\)
end

own:
L2 | The tangents to \(x^2+y^2=12\) at the ends of the chord \(2x+y=4\) meet at \(P\). Find \(P\). || \((6,3)\)
L2 | Tangents \(PA\) and \(PB\) are drawn from \(P(6,8)\) to \(x^2+y^2=25\). Find the area of triangle \(PAB\). || \(\frac{75\sqrt3}{4}\)
L2 | Tangents from \(P(4,-2)\) touch \(x^2+y^2-4x-8y+4=0\) at \(A\) and \(B\). Find the circumcentre of triangle \(PAB\). || \((3,1)\)
L2 | Find the points of the line \(x+y=4\) from which the two tangents to \(x^2+y^2=8\) are perpendicular. || \((4,0)\) and \((0,4)\)
L2 | The chord of contact of \(P\) with respect to \(x^2+y^2=10\) passes through \((1,2)\). Find the locus of \(P\). || \(x+2y=10\)
L2 | Tangents from \(P(6,8)\) touch \(x^2+y^2=25\) at \(A\) and \(B\). Find the circle through \(P,A,B\). || \(x^2+y^2-6x-8y=0\)
L3 | Tangents \(PA\) and \(PB\) are drawn from \(P(5,0)\) to \(x^2+y^2=9\). Find the length \(AB\) and the area of triangle \(PAB\). || \(\frac{24}5\) and \(\frac{192}{25}\)
L3 | The chord of contact of \(P\) with respect to \(x^2+y^2=16\) touches \(x^2+y^2=4\). Find the locus of \(P\). || \(x^2+y^2=64\)
L1 | Find the angle between the tangents from \((5,5)\) to \(x^2+y^2=25\). || \(90^\circ\)
end

npown:
L1 | Find the equation of the chord of contact of the tangents from \((3,1)\) to the circle \(x^2+y^2=5\). || \(3x+y=5\)
L1 | Tangents are drawn from \((6,8)\) to the circle \(x^2+y^2=25\). Find the distance of the chord of contact from the centre. || \(\frac52\)
end

# 10 | Chord With a Given Midpoint
tag: star
> Write a chord when its midpoint is known.
> Find the locus of the midpoints of a set of chords.
> Decide when two chords from a point can be bisected by a line.

start: Cut a round cake through a given point
You must cut a round cake by one straight cut so that a cherry is exactly in the middle of the cut. In how many directions can you hold the knife? Only in one, unless the cherry is at the centre.
end

## The equation of the chord

Let \(M(x_1,y_1)\) be the midpoint of a chord. One point and one direction fix the chord.

thm: Chord with midpoint \((x_1,y_1)\)
\[T=S_1.\]
That is, \(xx_1+yy_1+g(x+x_1)+f(y+y_1)+c=x_1^2+y_1^2+2gx_1+2fy_1+c\).
end

proof: the chord is \(T=S_1\)
fig: l10a | A chord and its midpoint \(M\)
The line from the centre \(C(-g,-f)\) to the midpoint \(M(x_1,y_1)\) is perpendicular to the chord. Its direction is \((x_1+g,\ y_1+f)\).
So the chord is \((x-x_1)(x_1+g)+(y-y_1)(y_1+f)=0\).
Multiply out: \(xx_1+yy_1+gx+fy=x_1^2+y_1^2+gx_1+fy_1\).
Add \(gx_1+fy_1+c\) to both sides: \(xx_1+yy_1+g(x+x_1)+f(y+y_1)+c=x_1^2+y_1^2+2gx_1+2fy_1+c\).
The left side is \(T\) and the right side is \(S_1\).
end

trick: Three uses of \(T\)
- Point **on** the circle: \(T=0\) is the tangent at that point.
- Point **outside** the circle: \(T=0\) is the chord of contact.
- Point **inside** the circle: \(T=S_1\) is the chord bisected at that point.
end

exq: JM20250129212 | Length of a chord from its midpoint

## The locus of midpoints
Let the midpoint be \((h,k)\). Write the chord as \(T=S_1\), use the condition that is given and at the end replace \((h,k)\) by \((x,y)\).

There are two common conditions.

**Condition 1: the chord passes through a fixed point \(P\).**

thm: Midpoints of the chords through \(P\)
The locus of the midpoints of all chords through a fixed point \(P\) is the circle on \(CP\) as diameter. If \(P\) is outside the given circle, take only the part inside it.
end

proof: the locus is the circle on \(CP\)
fig: l10b | Midpoints of the chords through \(P\)
Let \(M\) be the midpoint of a chord through \(P\). Then \(CM\) is perpendicular to the chord, and \(P\) is on the chord.
So \(\angle CMP=90^\circ\) (or \(M\) is \(C\) or \(P\) itself). Therefore \(M\) is on the circle with \(CP\) as diameter.
Conversely, let \(M\) be a point of that circle inside the given circle. The line \(PM\) is perpendicular to \(CM\), so \(M\) is the midpoint of the chord along \(PM\).
end

exn: AL-11M10-O1-23 | Chords through a fixed point

**Condition 2: the chord has a fixed length, or subtends a fixed angle at the centre.** Then its distance from the centre is fixed, so \(M\) moves on a **concentric** circle.

Chords that subtend the same angle \(2\alpha\) at the centre touch a concentric circle at their midpoints.

fig: l10c | Chords with the same angle at the centre

thm: Midpoints of chords of a fixed length or angle
If the chord has length \(2l\), the locus of its midpoint is the concentric circle of radius \(\sqrt{r^2-l^2}\). If the chord subtends the angle \(2\alpha\) at the centre, the radius is \(r\cos\alpha\).
end

proof: the locus is a concentric circle
Let \(M\) be the midpoint and \(A\) one end of the chord. Triangle \(CMA\) has a right angle at \(M\) and \(CA=r\).
If the chord has the length \(2l\), then \(AM=l\) and \(CM=\sqrt{r^2-l^2}\), which is constant.
If the chord subtends \(2\alpha\) at the centre, \(\angle ACM=\alpha\) and \(CM=r\cos\alpha\), which is constant.
So \(M\) stays at a fixed distance from \(C\): its locus is a circle with the centre \(C\).
end

exq: AIEEE200604300P93 | Chords with a given angle at the centre

**A harder condition: the chord subtends a right angle at a point \(A\) that is not the centre.** The midpoint of the hypotenuse of a right triangle is equidistant from its three vertices. So \(MA\) is half the chord, and \(MA^2=r^2-CM^2\).

exn: BB-18-5-012 | Right angle at another point

## Two chords from one point bisected by a line
Take a point \(P\) **on** the circle and a line. How many chords through \(P\) have their midpoint on the line? By Condition 1, the midpoints of the chords through \(P\) are on the circle with \(CP\) as diameter. So the question is only this: in how many points does the line cut that smaller circle? The point \(P\) itself must not be counted.

The midpoints of the chords from \(P\) are on the smaller circle. The line cuts it twice, so two chords are bisected.

fig: l10d | Chords from \(P\) bisected by a line

exq: JM20260404113 | Two chords bisected by an axis

sum:
- Chord with midpoint \((x_1,y_1)\): \(T=S_1\).
- Chords through a fixed point \(P\): the midpoints are on the circle on \(CP\) as diameter.
- Chords of a fixed length or angle: the midpoints are on a concentric circle.
- Right angle at \(A\): \(MA^2=r^2-CM^2\).
end

pyq: JM20240201281 JM202301242107 JM20230131298

try:
Find the chord of \(x^2+y^2=20\) whose midpoint is \((3,-1)\). || \(3x-y=10\)
Find the locus of the midpoints of the chords of length 8 of \(x^2+y^2=25\). || \(x^2+y^2=9\)
Find the locus of the midpoints of the chords of \(x^2+y^2=9\) that pass through \((1,2)\). || \(x^2+y^2-x-2y=0\)
Find the locus of the midpoints of the chords of \(x^2+y^2=4\) that subtend \(120^\circ\) at the centre. || \(x^2+y^2=1\)
end

own:
L1 | Find the length of the chord of \(x^2+y^2=36\) whose midpoint is \((2,4)\). || \(8\)
L2 | Find the chord of \(x^2+y^2-6x+2y-6=0\) that is bisected at \((1,1)\), and its length. || \(x-y=0\), \(4\sqrt2\)
L2 | Find the chord of \(x^2+y^2-4x-6y-12=0\) whose midpoint is \((1,1)\). || \(x+2y=3\)
L2 | Find the midpoint of the chord that \(x+2y=5\) cuts off on \(x^2+y^2=9\). || \((1,2)\)
L2 | Find the locus of the midpoints of the chords of \(x^2+y^2=16\) that have the slope 2. || \(x+2y=0\)
L2 | Find the locus of the midpoints of the chords of \(x^2+y^2-2x+4y-13=0\) that subtend \(90^\circ\) at the centre. || \((x-1)^2+(y+2)^2=9\)
L2 | Find the locus of the midpoints of the chords of \(x^2+y^2-2x=0\) that pass through the origin. || \(x^2+y^2-x=0\)
L3 | Find the locus of the midpoints of the chords of \(x^2+y^2=4\) that subtend a right angle at \((1,0)\). || \(2x^2+2y^2-2x-3=0\)
L3 | \(P\) moves on the line \(x+y=4\). Find the locus of the midpoint of its chord of contact with respect to \(x^2+y^2=4\). || \(x^2+y^2-x-y=0\)
L2 | Find the chord of \(x^2+y^2=25\) whose midpoint is \((2,1)\). || \(2x+y=5\)
end

npown:
L1 | Find the midpoint of the chord which the circle \(x^2+y^2=25\) cuts off on the line \(x+y=4\). || \((2,2)\)
L1 | Find the equation of the chord of the circle \(x^2+y^2=16\) whose midpoint is \((1,2)\). || \(x+2y=5\)
L2 | Find the length of the chord of the circle \(x^2+y^2-4x-2y-20=0\) whose midpoint is \((5,1)\). || \(8\)
L2 | The chord of the circle \(x^2+y^2=9\) with midpoint \((1,1)\) meets the axes at \(A\) and \(B\). Find the area of the triangle \(OAB\), where \(O\) is the origin. || \(2\)
L2 | Find the locus of the midpoints of the chords of the circle \(x^2+y^2=36\) which have length \(8\). || \(x^2+y^2=20\)
L2 | Find the locus of the midpoints of the chords of the circle \(x^2+y^2=16\) which pass through the point \((2,2)\). || \(x^2+y^2-2x-2y=0\)
L2 | Find the locus of the midpoints of the chords of the circle \(x^2+y^2=8\) which subtend a right angle at the centre. || \(x^2+y^2=4\)
L3 | Find the locus of the midpoints of the chords of the circle \(x^2+y^2=4\) which subtend a right angle at the point \((1,0)\). || \(2x^2+2y^2-2x-3=0\)
end

dppx: IIT201204081Q50 IIT200505220Q10 JM20230410196 AIEEE200405230P102 JM201504101P15 JM20250129117

# 11 | Two Circles and Common Tangents
tag: star
> Decide how two circles are placed from their centres and radii.
> Count the common tangents.
> Find the equations and the lengths of the common tangents.

start: Belts and wheels
The chain of a bicycle runs along two wheels of different size. The straight parts of the chain are common tangents. If the chain is crossed like the figure 8, it runs along the other two. How long is such a chain?
end

## Compare the distance with the radii
Two numbers decide everything: the distance \(d=C_1C_2\) between the centres, and the radii \(r_1,r_2\) through \(r_1+r_2\) and \(|r_1-r_2|\).

thm: Position of two circles and number of common tangents
- \(d>r_1+r_2\): separate, **4** common tangents.
- \(d=r_1+r_2\): they touch externally, **3** common tangents.
- \(|r_1-r_2|<d<r_1+r_2\): they cut at two points, **2** common tangents.
- \(d=|r_1-r_2|\neq0\): they touch internally, **1** common tangent.
- \(d<|r_1-r_2|\): one is inside the other, **no** common tangent.
end

proof: the number of common tangents
fig: l11a | The five positions of two circles
Let \(r_1\ge r_2\). A common point \(P\) of the circles gives a triangle \(C_1PC_2\) with sides \(r_1,r_2,d\). It exists exactly when \(r_1-r_2<d<r_1+r_2\). Then there are two common points, \(P\) and its image in \(C_1C_2\).
A line that touches both circles has both on the same side (direct) or on different sides (transverse).
Direct: draw through \(C_2\) the parallel to the tangent. It is at the distance \(r_1-r_2\) from \(C_1\). Through \(C_2\) there are two such lines if \(d>r_1-r_2\), one if \(d=r_1-r_2\neq0\), none if \(d<r_1-r_2\).
Transverse: here the parallel is at the distance \(r_1+r_2\) from \(C_1\). There are two such lines if \(d>r_1+r_2\), one if \(d=r_1+r_2\), none if \(d<r_1+r_2\).
Add the two numbers: \(2+2=4,\ 2+1=3,\ 2+0=2,\ 1+0=1,\ 0\).
end

Do not learn this as a list. Draw the picture and count the lines. Two circles cut at two points exactly when \(r_1,r_2,d\) are the sides of a triangle, and that is the triangle inequality.

exq: JM202103181101 | How are they placed?

exq: JM20260122108 | Two points of intersection

## The point of contact
When two circles touch, their centres and the point of contact are in one line.

- Touching externally: the point of contact divides \(C_1C_2\) **internally** in the ratio \(r_1:r_2\).
- Touching internally: it divides \(C_1C_2\) **externally** in the ratio \(r_1:r_2\).

exq: JM20210803226 | Point of contact

The common tangent at the point of contact is \(S_1-S_2=0\), where \(S_1=0\) and \(S_2=0\) are the equations of the two circles with the coefficients of \(x^2\) equal to 1. We will prove this in the next lecture.

exq: JM201904092P108 | Tangent at the point of contact

## Direct and transverse common tangents
def: Two kinds of common tangents
A **direct** common tangent has both circles on the same side. A **transverse** common tangent passes between them, so the circles are on opposite sides.
end

fig: l11b | The points \(D\) and \(I\) on the line of centres

Similar triangles show where they meet:

- the direct tangents meet at the point \(D\) that divides \(C_1C_2\) **externally** in the ratio \(r_1:r_2\);
- the transverse tangents meet at the point \(I\) that divides \(C_1C_2\) **internally** in the ratio \(r_1:r_2\).

If \(r_1=r_2\), the direct tangents are parallel to \(C_1C_2\) and do not meet.

**Method.** Find \(D\) or \(I\). Write a line of slope \(m\) through it. Its distance from **one** centre must be the radius of that circle.

ex: Transverse common tangents
Find the transverse common tangents of \(x^2+y^2=1\) and \((x-4)^2+y^2=1\).
sol:
\(d=4>1+1\), so the circles are separate.
\(I\) divides \((0,0),(4,0)\) in the ratio \(1:1\), so \(I=(2,0)\).
Line: \(y=m(x-2)\). Its distance from \((0,0)\) is 1: \(\frac{2|m|}{\sqrt{1+m^2}}=1\), so \(m=\pm\frac1{\sqrt3}\).
The tangents are \(x-2=\pm\sqrt3\,y\).
The direct tangents are \(y=\pm1\), as the radii are equal.
end

## Lengths of the common tangents

We measure a common tangent between its two points of contact.

thm: Lengths
\[\text{direct}=\sqrt{d^2-(r_1-r_2)^2},\qquad\text{transverse}=\sqrt{d^2-(r_1+r_2)^2}.\]
end

proof: the two lengths
fig: l11c | The length of a direct tangent
Let the direct tangent touch the circles at \(A\) and \(B\). \(C_1A\) and \(C_2B\) are both perpendicular to it, so they are parallel.
Draw \(C_1N\) parallel to \(AB\), with \(N\) on the line \(C_2B\). Then \(C_1N=AB\) and \(C_2N=|r_1-r_2|\).
Triangle \(C_1NC_2\) has a right angle at \(N\) and the hypotenuse \(d\): \(AB^2=d^2-(r_1-r_2)^2\).
For a transverse tangent the radii point to opposite sides, so \(C_2N=r_1+r_2\) and \(AB^2=d^2-(r_1+r_2)^2\).
end

exn: BB-18-1-002 | Both lengths

If the circles touch externally, \(d=r_1+r_2\) and the direct tangent has length \(2\sqrt{r_1r_2}\). This small result solves many questions on circles that rest on a line.

exq: JM201901091P27 | Three circles on a line

\(AN+NB=AB\) for three circles that rest on one line.

fig: l11d | Three circles on one line

## Distance between two circles
If the circles are separate, the least distance between a point of one and a point of the other is \(d-r_1-r_2\) and the greatest is \(d+r_1+r_2\). If one circle is inside the other, the least distance is \(|r_1-r_2|-d\).

sum:
- Compare \(d\) with \(r_1+r_2\) and with \(|r_1-r_2|\).
- Common tangents: 4, 3, 2, 1, 0 as the circles come closer.
- Direct tangents meet at the external division point, transverse ones at the internal one.
- Lengths: \(\sqrt{d^2-(r_1\mp r_2)^2}\).
- Touching externally: direct tangent \(=2\sqrt{r_1r_2}\).
end

pyq: JM20230415198 JM20240408165 JM20240201181

try:
Find the number of common tangents of \(x^2+y^2=1\) and \(x^2+y^2-2x-6y+6=0\). || \(4\)
The circles \(x^2+y^2=9\) and \(x^2+y^2-8x+c=0\) touch externally. Find \(c\). || \(15\)
Find the least distance between a point of \(x^2+y^2=1\) and a point of \((x-6)^2+(y-8)^2=9\). || \(6\)
Two circles of radii 4 and 1 touch externally. Find the length of their direct common tangent. || \(4\)
end

own:
L2 | Find the length of a transverse common tangent of \(x^2+y^2=4\) and \((x-5)^2+y^2=1\). || \(4\)
L2 | Find the length of a direct common tangent of \(x^2+y^2=4\) and \((x-5)^2+y^2=1\). || \(2\sqrt6\)
end

# 12 | Common Chord and Family of Circles
tag: star
> Find the common chord of two circles, and its length.
> Write all circles through the common points of two circles, or of a circle and a line.
> Use the radical axis and the condition for circles to cut at right angles.

start: Two circles of light
Two lamps throw circles of light on a wall, and the circles overlap. The two crossing points fix a line. The surprise: you get its equation by one subtraction, without finding the points.
end

## The common chord
Let two circles, with the coefficients of \(x^2\) equal to 1, be
\[S\equiv x^2+y^2+2g_1x+2f_1y+c_1=0,\qquad S'\equiv x^2+y^2+2g_2x+2f_2y+c_2=0.\]

thm: Common chord
\[S-S'=2(g_1-g_2)x+2(f_1-f_2)y+c_1-c_2=0.\]
It is perpendicular to the line of centres. If the circles touch, the same equation is their common tangent at the point of contact.
end

proof: \(S-S'=0\) is the common chord
fig: l12a | The common chord \(PQ\)
Let \(P\) and \(Q\) be the common points. At each of them \(S=0\) and \(S'=0\), so \(S-S'=0\).
In \(S-S'\) the terms \(x^2+y^2\) cancel. What is left is of the first degree, so it is a line.
This line passes through \(P\) and \(Q\), and only one line does. So it is the common chord.
Its normal has the direction \((g_1-g_2,\ f_1-f_2)\), which is the direction of \(C_1C_2\). So the chord is perpendicular to the line of centres.
end

The length comes from the chord formula: \(PQ=2\sqrt{r_1^2-d_1^2}\), where \(d_1\) is the distance of \(C_1\) from the chord.

exq: JM201904121P104 | Length of the common chord

If the radii at \(P\) are perpendicular, triangle \(C_1PC_2\) is right-angled at \(P\), and half the common chord is the altitude to \(C_1C_2\). Then \(PQ=\frac{2r_1r_2}{\sqrt{r_1^2+r_2^2}}\).

exq: JM202108262106 | Bisecting a circumference

## Family of circles
def: Family of circles
A **family** is a set of circles given by one equation with a parameter \(\lambda\). Each value of \(\lambda\) gives one circle, and all of them share a property.
end

**Circle and line.** The circles through the common points of \(S=0\) and the line \(L=0\) are \(S+\lambda L=0\).

**Two circles.** The circles through the common points of \(S=0\) and \(S'=0\) are \(S+\lambda S'=0\), \(\lambda\neq-1\). For \(\lambda=-1\) the equation is the common chord. It is often easier to use \(S+\lambda(S-S')=0\), because the coefficient of \(x^2\) stays 1.

fig: l12b | Circles through two fixed points

The reason is the one used before. At a common point, both expressions are zero, so the sum is zero for every \(\lambda\). One more condition gives \(\lambda\), and we never need the common points.

exq: AIEEE201205070P82 | Circle through the common points and one more point

exq: JM20260128114 | The common chord as diameter

trick: Of all circles through two points, the smallest has the chord as diameter
So "the circle of least radius through the common points" and "the circle on the common chord as diameter" ask the same thing. Put the centre on the chord.
end

ex: Two circles
Find the circle through the common points of \(x^2+y^2-2x-4=0\) and \(x^2+y^2+4y-4=0\) whose centre is on \(x=y+3\).
sol:
\(S-S'=-2x-4y=0\), so the common chord is \(x+2y=0\).
Family: \(x^2+y^2-2x-4+\lambda(x+2y)=0\), with centre \(\left(1-\frac\lambda2,-\lambda\right)\).
On \(x=y+3\): \(1-\frac\lambda2=-\lambda+3\), so \(\lambda=4\).
The circle is \(x^2+y^2+2x+8y-4=0\), with centre \((-1,-4)\).
end

## The radical axis {adv}
What does \(S-S'=0\) mean when the circles do not meet? The line still exists. At a point \((x,y)\) of it, \(S=S'\), so the powers of the point with respect to the two circles are equal.

def: Radical axis
The **radical axis** of two circles is the locus of the points that have equal powers with respect to both. Its equation is \(S-S'=0\). From every point of it outside the circles, the tangents to the two circles are equal.
end

fig: l12c | The radical axis

- It is perpendicular to the line of centres.
- If the circles cut, it is the common chord. If they touch, it is the common tangent at the point of contact.
- Concentric circles have no radical axis.
- It bisects every direct common tangent.

The radical axes of three circles, taken in pairs, meet at one point if the centres are not in a line. This is the **radical centre**. The tangents from it to the three circles are equal.

exq: IIT200505220Q03 | Radical centre of three touching circles

## Circles that cut at right angles {adv}
The angle between two circles is the angle between their tangents at a common point. If it is \(90^\circ\), the circles are **orthogonal**. Each tangent then passes through the centre of the other circle, so \(C_1P\perp C_2P\) and
\[C_1C_2^2=r_1^2+r_2^2.\]

thm: Condition for orthogonal circles
\[2g_1g_2+2f_1f_2=c_1+c_2.\]
end

proof: \(2g_1g_2+2f_1f_2=c_1+c_2\)
fig: l12d | Orthogonal circles
Let \(P\) be a common point. The angle between the circles is the angle between the tangents at \(P\). It is \(90^\circ\) exactly when the radii \(C_1P\) and \(C_2P\) are perpendicular.
So \(C_1C_2^2=r_1^2+r_2^2\).
Put in the centres and radii: \((g_1-g_2)^2+(f_1-f_2)^2=(g_1^2+f_1^2-c_1)+(g_2^2+f_2^2-c_2)\).
The squares cancel: \(-2g_1g_2-2f_1f_2=-c_1-c_2\).
end

exq: IIT200004111Q24 | Orthogonal circles

exq: AIEEE200405230P103 | Orthogonal circle through a point

sum:
- Common chord or radical axis: \(S-S'=0\), with the coefficients of \(x^2\) equal to 1.
- Length of the common chord: \(2\sqrt{r_1^2-d_1^2}\).
- Families: \(S+\lambda L=0\) and \(S+\lambda S'=0\).
- Smallest circle through two common points: the common chord is a diameter.
- Orthogonal: \(2g_1g_2+2f_1f_2=c_1+c_2\).
end

pyq: JM20200904294 JM20240405278 JA20140000111M10Q05

try:
Find the common chord of \(x^2+y^2+4x-2y=5\) and \(x^2+y^2+2x+4y=1\). || \(x-3y=2\)
Find the circle through the common points of \(x^2+y^2=9\) and \(x+y=1\) that passes through \((3,4)\). || \(3x^2+3y^2-8x-8y-19=0\)
Find \(k\) if \(x^2+y^2=4\) and \(x^2+y^2-6x+k=0\) are orthogonal. || \(k=4\)
Two circles of radii 6 and 8 cut at right angles. Find the length of their common chord. || \(\frac{48}{5}\)
end

own:
L2 | Find the length of the common chord of \(x^2+y^2=25\) and \(x^2+y^2-8x-6y+15=0\). || \(6\)
L2 | Find the circle that passes through the common points of \(x^2+y^2-4=0\) and \(x+y=1\), and through the origin. || \(x^2+y^2-4x-4y=0\)
L3 | The circle \(x^2+y^2-2x-6y+k=0\) bisects the circumference of \(x^2+y^2-4x+2y-4=0\). Find \(k\). || \(-16\)
L3 | Find the point from which the tangents to \(x^2+y^2=1\), \(x^2+y^2-8x+15=0\) and \(x^2+y^2+10y+24=0\) are equal. || \(\left(2,-\frac52\right)\)
L2 | Find the circle through \((1,1)\) and the common points of \(x^2+y^2=6\) and \(x^2+y^2-6x+8=0\). || \(x^2+y^2-3x+1=0\)
L3 | Find the equation of the circle of least radius through the common points of \(x^2+y^2=10\) and \(x-y+2=0\). || \(x^2+y^2+2x-2y-6=0\)
end

# 14 | Locus Problems on Circles
> Find a locus in five clear steps.
> Recognise when a locus is a circle.
> Find the locus of the centre of a circle that touches given circles and lines.

start: A goat on a rope
A goat is tied to a post. The edge of the grass that it eats is a circle. Now tie the rope to the middle of a moving stick, or let the goat keep twice as far from one tree as from another. What is the edge now?
end

## What a locus question asks
def: Locus
The **locus** of a point is the set of all positions that the point can take while it satisfies a given condition.
end

The method is always the same.

1. Call the moving point \((h,k)\).
2. Write the condition as an equation. Use other unknowns such as \(\theta\) or \(m\) if you need them.
3. Remove every other unknown.
4. Replace \((h,k)\) by \((x,y)\).
5. Check whether some points must be left out.

exq: JM20210826113 | The basic method

## Four conditions that give a circle
**1. A fixed distance from a fixed point.** This is the definition.

**2. A fixed segment seen at a right angle.** If \(\angle APB=90^\circ\), then \(P\) is on the circle with \(AB\) as diameter, except \(A\) and \(B\).

**3. A fixed sum of squares of distances.** If \(PA^2+PB^2+\dots\) is constant, the locus is a circle whose centre is the centroid of the fixed points.

**4. A fixed ratio of distances.** Let \(PA=n\,PB\) with \(n\neq1\).

thm: Circle of Apollonius
If \(PA:PB=n:1\) with \(n\neq1\), the locus of \(P\) is a circle. A diameter of it joins the points that divide \(AB\) internally and externally in the ratio \(n:1\). If \(n=1\), the locus is the perpendicular bisector of \(AB\).
end

proof: the locus is a circle
Choose the axes so that \(A=(0,0)\) and \(B=(b,0)\). Let \(P=(x,y)\) with \(PA^2=n^2PB^2\).
\(x^2+y^2=n^2(x^2+y^2-2bx+b^2)\), so \((n^2-1)(x^2+y^2)-2n^2bx+n^2b^2=0\).
For \(n\neq1\) divide by \(n^2-1\). The square terms are equal and there is no \(xy\) term: it is a circle with its centre on \(AB\).
It meets the line \(AB\) where \(PA=n\,PB\) on that line, that is, at the points \(D\) and \(E\) that divide \(AB\) internally and externally in the ratio \(n:1\). The centre is on \(AB\), so \(DE\) is a diameter.
For \(n=1\) the square terms cancel and \(x=\frac b2\): the perpendicular bisector.
end

\(PA=2PB\) for every point \(P\) of the circle. \(D\) and \(E\) divide \(AB\) internally and externally in the ratio \(2:1\).

fig: l14a | The circle of Apollonius for \(PA=2PB\)

exq: JM20210224288 | A fixed ratio of distances

## A point that depends on a point of a circle
Suppose \(Q\) moves on a circle and \(P\) divides \(AQ\) in a fixed ratio, where \(A\) is fixed. Write \(Q\) in terms of \(P\) and put it in the circle. The locus is always a circle: the first circle, made smaller or larger from \(A\).

thm: Shrinking a circle towards a point
If \(AP:AQ=t:1\) and \(Q\) moves on a circle with centre \(C\) and radius \(r\), then \(P\) moves on a circle of radius \(t\,r\). Its centre \(C'\) divides \(AC\) so that \(AC':AC=t:1\).
end

proof: the locus of \(P\)
fig: l14b | The midpoint of \(AQ\)
Let \(C'\) be the point of \(AC\) with \(AC':AC=t:1\). It does not move.
The triangles \(AC'P\) and \(ACQ\) have the angle at \(A\) in common and the sides in the same ratio \(t:1\). So they are similar.
Therefore \(C'P=t\cdot CQ=t\,r\), which is constant.
So \(P\) is on the circle with centre \(C'\) and radius \(t\,r\).
end

trick: Shrink the circle
If \(P\) divides \(AQ\) in a fixed ratio and \(Q\) moves on a circle, you need no parameter. \(P\) moves on a smaller copy of the circle. Its centre divides \(AC\) in the same ratio, and its radius is \(r\cdot\frac{AP}{AQ}\).
end

exq: JM202304102100 | Dividing a segment

## Removing a parameter
When the moving point is given through an angle \(\theta\), get \(\cos\theta\) and \(\sin\theta\) alone and use \(\cos^2\theta+\sin^2\theta=1\).

exn: AL-11M10-DY3-6 | Midpoint of the part between the axes

exq: JM201404091P16 | Foot of a perpendicular

## The locus of a centre
Let a moving circle have centre \(P(h,k)\) and radius \(\rho\). Write each contact as an equation:

- it touches the \(x\)-axis: \(\rho=|k|\); it touches the \(y\)-axis: \(\rho=|h|\);
- it touches a fixed circle \((C,r)\) externally: \(PC=\rho+r\);
- it is inside a fixed circle \((C,r)\) and touches it: \(PC=r-\rho\).

Then remove \(\rho\).

The centres of the circles that touch the \(x\)-axis and the given circle externally are on a parabola.

fig: l14c | The path of the centre

exq: JM20220625296 | Touching a line and an axis

If both conditions are contacts with circles, \(PC_1\pm PC_2\) becomes constant when \(\rho\) is removed. The locus is then an ellipse (constant sum) or a branch of a hyperbola (constant difference), with the fixed centres as foci.

ex: Touching two circles
A moving circle touches \(x^2+y^2=1\) externally and touches \(x^2+y^2=25\) internally. Find the locus of its centre.
sol:
\(PO=\rho+1\) and \(PO=5-\rho\).
Add: \(2\,PO=6\), so \(PO=3\).
The locus is \(x^2+y^2=9\). Here the two foci are the same point, so the ellipse is a circle.
end

note: Check the locus at the end
The equation may contain points that the moving point can never reach. For the right angle on \(AB\), the points \(A\) and \(B\) are left out. For a tangent that must cut both axes, the points of contact on the axes are left out.
end

sum:
- Call the point \((h,k)\), write the condition, remove the other unknowns, then replace \((h,k)\) by \((x,y)\).
- \(PA=n\,PB\), \(n\neq1\): a circle.
- \(P\) on \(AQ\) in a fixed ratio with \(Q\) on a circle: a circle of radius \(tr\).
- Contacts: \(PC=\rho+r\) externally, \(PC=r-\rho\) internally from inside.
- Constant \(PC_1+PC_2\): an ellipse with foci \(C_1,C_2\).
end

pyq: JM20230410196 JM20210318249 JA20160000111M10Q05

try:
Find the locus of a point whose distance from \((3,0)\) is twice its distance from the origin. || \(x^2+y^2+2x-3=0\)
\(Q\) moves on \(x^2+y^2=16\) and \(A\) is \((4,0)\). Find the locus of the midpoint of \(AQ\). || \((x-2)^2+y^2=4\)
Find the locus of the centre of a circle of radius 2 that touches \(x^2+y^2=9\) externally. || \(x^2+y^2=25\)
A circle passes through \((0,1)\) and touches the \(x\)-axis. Find the locus of its centre. || \(x^2=2y-1\)
end

own:
L2 | \(Q\) moves on \(x^2+y^2=9\) and \(A\) is \((6,3)\). \(P\) divides \(AQ\) in the ratio \(AP:PQ=1:2\). Find the locus of \(P\). || \((x-4)^2+(y-2)^2=1\)
L2 | The ends of a rod of length 10 move on the \(x\)-axis and the \(y\)-axis. Find the locus of the midpoint of the rod. || \(x^2+y^2=25\)
L3 | A circle touches \(x^2+y^2-4y+3=0\) externally and also touches the \(x\)-axis, on the same side as the given circle. Find the locus of its centre. || \(x^2=6y-3\)
L1 | The length of the tangent from \(P\) to \(x^2+y^2=9\) is 4. Find the locus of \(P\). || \(x^2+y^2=25\)
L2 | The tangents from \(P\) to \(x^2+y^2=4\) and \(x^2+y^2-6x+5=0\) have equal lengths. Find the locus of \(P\). || \(2x=3\)
end
