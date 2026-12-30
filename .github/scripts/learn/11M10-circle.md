# 1 | Centre and Radius
> Write the equation of a circle from its centre and radius, and read both from an equation.
> Recognise when a second-degree equation is a circle.
> Use the diameter form and the parametric form.
> Reflect a circle in a line and handle polygons drawn inside a circle.

## The definition and the first equation
A circle is a set of points, not a curve that we happen to draw with a compass. The compass only keeps one length fixed, and that is the whole idea.

def: Circle
A **circle** is the set of all points of a plane that are at a fixed distance from a fixed point of that plane. The fixed point is the **centre** and the fixed distance is the **radius**.
end

Let the centre be \(C(h,k)\) and the radius \(r\). A point \(P(x,y)\) lies on the circle exactly when \(CP=r\). The distance formula gives \(\sqrt{(x-h)^2+(y-k)^2}=r\). Both sides are non-negative, so we lose nothing by squaring.

fig: l1a | Every point \(P\) of the circle satisfies \(CP=r\). The dashed right triangle has legs \(x-h\) and \(y-k\).

thm: Centre-radius form
The circle with centre \((h,k)\) and radius \(r\) is
\[(x-h)^2+(y-k)^2=r^2.\]
If the centre is the origin, this becomes \(x^2+y^2=r^2\).
end

ex: From centre and one point
Find the equation of the circle with centre \((2,-3)\) that passes through \((5,1)\).
sol:
The radius is the distance from the centre to the given point:
\(r=\sqrt{(5-2)^2+(1+3)^2}=\sqrt{9+16}=5\).
So the circle is \((x-2)^2+(y+3)^2=25\).
end

## The general form
Expand the centre-radius form: \(x^2+y^2-2hx-2ky+(h^2+k^2-r^2)=0\). The second-degree part is always \(x^2+y^2\), followed by terms in \(x\) and \(y\) and a constant. It is usual to name the coefficients so that no fractions appear:
\[x^2+y^2+2gx+2fy+c=0.\]
Now travel backwards. Add \(g^2+f^2\) to both sides to complete the squares:
\[(x+g)^2+(y+f)^2=g^2+f^2-c.\]
Comparing this with the centre-radius form gives the most used result of the chapter.

thm: Centre and radius from the general form
For \(x^2+y^2+2gx+2fy+c=0\),
\[\text{centre}=(-g,-f),\qquad r=\sqrt{g^2+f^2-c}.\]
The centre is found by halving the coefficients of \(x\) and \(y\) and changing the signs.
end

The number \(g^2+f^2-c\) decides what the equation represents.
- If \(g^2+f^2-c>0\), it is a real circle.
- If \(g^2+f^2-c=0\), it is the single point \((-g,-f)\), called a **point circle**.
- If \(g^2+f^2-c<0\), no real point satisfies the equation.

note: Make the coefficients of \(x^2\) and \(y^2\) equal to 1 first
The formulas for centre and radius are true only when the coefficients of \(x^2\) and \(y^2\) are both 1. For \(3x^2+3y^2-6x+12y-1=0\), divide by 3 before reading anything.
end

ex: Reading the general form
Find the centre and radius of \(2x^2+2y^2-8x+12y-6=0\).
sol:
Divide by 2: \(x^2+y^2-4x+6y-3=0\).
Here \(2g=-4\) and \(2f=6\), so \(g=-2\), \(f=3\), \(c=-3\).
The centre is \((-g,-f)=(2,-3)\) and \(r=\sqrt{4+9+3}=4\).
end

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

ex: Two diameters
The lines \(2x-3y=5\) and \(3x-4y=7\) are along diameters of a circle whose area is 154 square units. Take \(\pi=\frac{22}{7}\) and find its equation.
sol:
Solve the two lines together. From the first, \(x=\frac{5+3y}{2}\). Put it in the second: \(\frac{3(5+3y)}{2}-4y=7\), so \(15+9y-8y=14\) and \(y=-1\). Then \(x=1\).
The centre is \((1,-1)\).
\(\pi r^2=154\) gives \(r^2=49\).
The circle is \((x-1)^2+(y+1)^2=49\).
end

## The diameter form
Suppose we know the ends \(A(x_1,y_1)\) and \(B(x_2,y_2)\) of a diameter. The angle in a semicircle is a right angle, so for any other point \(P(x,y)\) of the circle, \(PA\perp PB\).

fig: l1b | \(AB\) is a diameter, so \(\angle APB=90^\circ\) for every other point \(P\) of the circle.

The product of the slopes of \(PA\) and \(PB\) is \(-1\):
\[\frac{y-y_1}{x-x_1}\cdot\frac{y-y_2}{x-x_2}=-1.\]

thm: Diameter form
The circle on the segment joining \((x_1,y_1)\) and \((x_2,y_2)\) as diameter is
\[(x-x_1)(x-x_2)+(y-y_1)(y-y_2)=0.\]
end

This form is very helpful when only the **equations** of the coordinates are known. If \(x_1,x_2\) are the roots of \(x^2+ax+b=0\) and \(y_1,y_2\) are the roots of \(y^2+py+q=0\), then the two products are exactly those quadratics, and the circle is \(x^2+ax+b+y^2+py+q=0\). No root has to be found.

ex: Ends of a diameter as roots
The abscissae of \(A\) and \(B\) are the roots of \(x^2+2x-7=0\) and their ordinates are the roots of \(y^2-4y-4=0\). Find the radius of the circle on \(AB\) as diameter.
sol:
Add the two quadratics: \(x^2+y^2+2x-4y-11=0\).
The centre is \((-1,2)\) and \(r=\sqrt{1+4+11}=4\).
end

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

fig: l1c | The mirror changes the centre, not the radius.

ex: Image of a circle
Find the image of the circle \(x^2+y^2-6x+4y+12=0\) in the line \(x+y+3=0\).
sol:
The centre is \((3,-2)\) and \(r=\sqrt{9+4-12}=1\).
For the image of the centre, \(\frac{x'-3}{1}=\frac{y'+2}{1}=-\frac{2(3-2+3)}{2}=-4\).
So \((x',y')=(-1,-6)\).
The image is \((x+1)^2+(y+6)^2=1\).
end

## Regular figures inside a circle
For a circle of radius \(R\):

- an inscribed **equilateral triangle** has side \(R\sqrt3\) and area \(\frac{3\sqrt3}{4}R^2\);
- an inscribed **square** has diagonal \(2R\) and side \(R\sqrt2\);
- an inscribed **rectangle** has both diagonals along diameters.

For an equilateral triangle, the centroid, circumcentre and incentre are the same point, and the inradius is \(\frac R2\).

ex: Equilateral triangle in a circle
An equilateral triangle is inscribed in \(x^2+y^2-4x+6y-3=0\). Find its area.
sol:
\(R^2=4+9+3=16\).
Area \(=\frac{3\sqrt3}{4}\times16=12\sqrt3\) square units.
end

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

## Three conditions fix a circle
The general equation \(x^2+y^2+2gx+2fy+c=0\) has three unknowns \(g,f,c\). So **three independent conditions** are needed to fix a circle. Three points that are not in a line give exactly three conditions, and so exactly one circle passes through them. It is the **circumcircle** of the triangle they form.

If the three points are in a line, no circle passes through them, because a line cuts a circle in at most two points.

fig: l2a | The perpendicular bisectors of two chords meet at the centre of the circle through \(A,B\) and \(C\).

## Method 1: put the points in the general equation
Put each point in the general equation. This gives three linear equations in \(g,f,c\). Subtract them in pairs to remove \(c\).

ex: Circle through three points
Find the circle through \((1,1)\), \((2,-1)\) and \((3,2)\).
sol:
Let the circle be \(x^2+y^2+2gx+2fy+c=0\). The points give
\((1,1):\ 2+2g+2f+c=0\)  ... (i)
\((2,-1):\ 5+4g-2f+c=0\)  ... (ii)
\((3,2):\ 13+6g+4f+c=0\)  ... (iii)
(ii) − (i): \(3+2g-4f=0\). (iii) − (i): \(11+4g+2f=0\).
Solving, \(g=-\frac52\) and \(f=-\frac12\). From (i), \(c=-2+5+1=4\).
The circle is \(x^2+y^2-5x-y+4=0\).
end

## Method 2: find the centre first
The centre is equidistant from all three points. Write \(CA^2=CB^2\) and \(CB^2=CC'^2\). The square terms cancel and two linear equations remain. This method is quicker when the question wants only the centre or the radius.

## Look for a right angle first
Before you start a long calculation, check the slopes. If the triangle has a right angle, its **hypotenuse is a diameter** of the circle. The diameter form then gives the answer in one line.

thm: Circle through the origin and two points on the axes
If a circle passes through \(O(0,0)\), \(A(a,0)\) and \(B(0,b)\), then \(\angle AOB=90^\circ\), so \(AB\) is a diameter and the circle is
\[x^2+y^2-ax-by=0.\]
Its centre is \(\left(\frac a2,\frac b2\right)\) and its radius is \(\frac12\sqrt{a^2+b^2}\).
end

fig: l2b | The angle at \(O\) is a right angle, so \(AB\) is a diameter.

ex: A right angle saves time
Find the circle through \((0,0)\), \((6,0)\) and \((0,-8)\), and its radius.
sol:
The first point is the origin and the other two are on the axes, so \(a=6\) and \(b=-8\).
The circle is \(x^2+y^2-6x+8y=0\) and its radius is \(\frac12\sqrt{36+64}=5\).
end

ex: Centre on a given line
A circle passes through \((1,2)\) and \((3,4)\), and its centre is on the line \(3x+y=9\). Find it.
sol:
The centre lies on the perpendicular bisector of the chord joining \((1,2)\) and \((3,4)\). The midpoint is \((2,3)\) and the slope of the chord is 1, so the bisector is \(y-3=-(x-2)\), that is, \(x+y=5\).
Solve \(x+y=5\) and \(3x+y=9\): \(x=2,\ y=3\).
\(r^2=(2-1)^2+(3-2)^2=2\).
The circle is \((x-2)^2+(y-3)^2=2\). Here the given points turn out to be the ends of a diameter.
end

## When are four points concyclic?
Four points are **concyclic** if one circle passes through all of them. The method never changes: find the circle through the three easiest points and put the fourth point in it.

ex: A concyclic condition
The points \((0,0)\), \((2,0)\), \((0,4)\) and \((k,k)\), \(k\neq0\), are concyclic. Find \(k\).
sol:
The circle through the first three is \(x^2+y^2-2x-4y=0\).
Put \((k,k)\): \(2k^2-6k=0\), so \(k=3\) (as \(k\neq0\)).
end

Geometry gives a second test. If two lines through a point \(P\) cut a circle at \(A,B\) and at \(C,D\), then \(PA\cdot PB=PC\cdot PD\). So if the lines \(a_1x+b_1y+c_1=0\) and \(a_2x+b_2y+c_2=0\) meet the coordinate axes in four different concyclic points, taking \(P\) as the origin gives
\[\frac{c_1}{a_1}\cdot\frac{c_2}{a_2}=\frac{c_1}{b_1}\cdot\frac{c_2}{b_2}\ \Rightarrow\ a_1a_2=b_1b_2.\]

ex: Two lines and the axes
The lines \(2x+3y=6\) and \(\lambda x+4y=20\) cut the coordinate axes in four different concyclic points. Find \(\lambda\).
sol:
\(a_1a_2=b_1b_2\) gives \(2\lambda=3\times4\), so \(\lambda=6\).
Check: the first line meets the axes at \((3,0),(0,2)\) and the second at \(\left(\frac{10}{3},0\right),(0,5)\). Also \(3\times\frac{10}{3}=10=2\times5\).
end

## All circles through two points
Only two points are not enough to fix a circle. Infinitely many circles pass through \(A(x_1,y_1)\) and \(B(x_2,y_2)\). All of them are contained in one equation. Let \(D=0\) be the circle on \(AB\) as diameter and \(L=0\) the line \(AB\). Both \(D\) and \(L\) vanish at \(A\) and at \(B\), so \(D+\lambda L\) also vanishes there.

thm: Family of circles through two points
\[(x-x_1)(x-x_2)+(y-y_1)(y-y_2)+\lambda\,L=0,\]
where \(L=0\) is the equation of the line \(AB\). Each value of \(\lambda\) gives one circle.
end

fig: l2c | Three members of the family through \(A\) and \(B\). Their centres are on the perpendicular bisector of \(AB\).

ex: Choosing one member of the family
Find the circle through \((1,0)\) and \((0,1)\) that also passes through \((3,2)\).
sol:
Circle on the segment as diameter: \((x-1)x+y(y-1)=0\). Line: \(x+y-1=0\).
Family: \(x^2+y^2-x-y+\lambda(x+y-1)=0\).
Put \((3,2)\): \(13-5+4\lambda=0\), so \(\lambda=-2\).
The circle is \(x^2+y^2-3x-3y+2=0\).
end

note: The smallest circle through two points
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

# 3 | Circles Touching the Axes
> Find the intercepts that a circle cuts on the axes.
> Write the equation of a circle that touches one axis or both.
> Count the points that a circle has in common with the axes.

## Intercepts on the axes
Let the circle \(x^2+y^2+2gx+2fy+c=0\) meet the \(x\)-axis. Put \(y=0\): \(x^2+2gx+c=0\). If its roots are \(x_1,x_2\), the length cut off is
\[|x_1-x_2|=\sqrt{(x_1+x_2)^2-4x_1x_2}=\sqrt{4g^2-4c}.\]
Put \(x=0\) in the same way for the \(y\)-axis.

thm: Lengths of the intercepts
\[\text{on the }x\text{-axis}=2\sqrt{g^2-c},\qquad \text{on the }y\text{-axis}=2\sqrt{f^2-c}.\]
end

The same result can be seen in a picture. The distance of the centre from the \(x\)-axis is \(|k|\). Half the chord, this distance and the radius make a right triangle, so half the intercept is \(\sqrt{r^2-k^2}\). You need not remember a formula if you can draw this triangle.

fig: l3a | Half the intercept on the \(x\)-axis is \(\sqrt{r^2-k^2}\), and half the intercept on the \(y\)-axis is \(\sqrt{r^2-h^2}\).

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
If a circle touches the \(x\)-axis, the distance of its centre from the \(x\)-axis is the radius: \(r=|k|\). If it touches the \(y\)-axis, \(r=|h|\).

thm: Circles that touch an axis
- Touching the \(x\)-axis: \((x-h)^2+(y-k)^2=k^2\). It touches at \((h,0)\).
- Touching the \(y\)-axis: \((x-h)^2+(y-k)^2=h^2\). It touches at \((0,k)\).
end

fig: l3b | Left: the circle touches the \(x\)-axis at \((h,0)\) and \(r=k\). Right: it touches the \(y\)-axis at \((0,k)\) and \(r=h\).

ex: Touching the \(x\)-axis with a given intercept
A circle touches the \(x\)-axis at \((4,0)\) and cuts off a length of 6 on the \(y\)-axis. Find it.
sol:
The centre is \((4,k)\) and \(r=|k|\).
The distance of the centre from the \(y\)-axis is 4 and half the intercept is 3, so \(r^2=4^2+3^2=25\) and \(k=\pm5\).
There are two circles: \((x-4)^2+(y\mp5)^2=25\).
end

note: Do not lose a circle
"At a distance of 4 from the origin" means \((4,0)\) **or** \((-4,0)\). Together with \(k=\pm5\) there would be four circles. Read the words of the question again before you choose a sign.
end

ex: Touching the \(y\)-axis and passing through a point
A circle touches the \(y\)-axis at \((0,3)\) and passes through \((1,0)\). Find its radius.
sol:
The centre is \((h,3)\) with \(r=|h|\).
\((1-h)^2+9=h^2\) gives \(1-2h+9=0\), so \(h=5\).
The radius is 5.
end

## Touching both axes
If a circle touches both axes, \(|h|=|k|=r\). So the centre is on \(y=x\) or on \(y=-x\).

thm: Circles that touch both axes
\[(x\mp a)^2+(y\mp a)^2=a^2\qquad(a>0).\]
There is one circle of radius \(a\) in each quadrant. In the first quadrant, it is \(x^2+y^2-2ax-2ay+a^2=0\).
end

fig: l3c | The four circles of radius \(a\) that touch both axes.

ex: Through a given point
Find the circles that touch both axes and pass through \((2,1)\).
sol:
The point is in the first quadrant, so the circle is there as well: \((x-a)^2+(y-a)^2=a^2\).
Put \((2,1)\): \((2-a)^2+(1-a)^2=a^2\), so \(a^2-6a+5=0\) and \(a=1\) or \(a=5\).
The circles are \((x-1)^2+(y-1)^2=1\) and \((x-5)^2+(y-5)^2=25\).
end

## How many points in common with the axes?
A favourite question asks when a circle and the two axes have **exactly three** common points. There are two ways for this to happen:

- The circle touches one axis and cuts the other axis at two points.
- The circle passes through the origin and cuts each axis at one more point. The origin is counted only once.

fig: l3d | Two different ways to have exactly three points in common with the axes.

ex: Exactly three common points
Find the values of \(c\) for which \(x^2+y^2-4x-6y+c=0\) has exactly three points in common with the axes.
sol:
Here \(g=-2,\ f=-3\), so \(g^2=4,\ f^2=9\), and the circle is real for \(c<13\).
Case 1, through the origin: \(c=0\). The circle also passes through \((4,0)\) and \((0,6)\). That makes three points.
Case 2, touching the \(x\)-axis: \(g^2=c\), so \(c=4\). Now \(f^2-c=5>0\), so it cuts the \(y\)-axis twice. That makes three points.
Case 3, touching the \(y\)-axis: \(f^2=c\), so \(c=9\). But \(g^2-c<0\), so the \(x\)-axis is not met at all. That makes only one point.
So \(c=0\) or \(c=4\).
end

ex: Equal intercepts, and a check
Is there a circle with centre in the first quadrant and on \(x+y=6\) that passes through \((3,4)\) and cuts off equal lengths on the axes?
sol:
Equal intercepts mean \(r^2-k^2=r^2-h^2\), so \(|h|=|k|\). In the first quadrant, \(h=k\).
On \(x+y=6\) this gives the centre \((3,3)\).
The radius is the distance from \((3,3)\) to \((3,4)\), which is 1. But then \(r<k\), and the circle does not reach the axes at all.
So no such circle exists. Always check that the intercepts are real.
end

sum:
- Intercepts: \(2\sqrt{g^2-c}\) on the \(x\)-axis and \(2\sqrt{f^2-c}\) on the \(y\)-axis.
- Touching the \(x\)-axis: \(r=|k|\), \(g^2=c\). Touching the \(y\)-axis: \(r=|h|\), \(f^2=c\).
- Touching both axes: \(|h|=|k|=r\).
- Exactly three common points: touch one axis and cut the other, or pass through the origin.
end

pyq: JM201904122P55 JM202103162103 JM20260402124

try:
Find the length that \(x^2+y^2-8x+2y+7=0\) cuts off on the \(x\)-axis. || \(6\)
A circle of radius 3 touches both axes in the second quadrant. Write its equation. || \((x+3)^2+(y-3)^2=9\)
Find the circles that touch both axes and pass through \((4,2)\). || \((x-2)^2+(y-2)^2=4\) and \((x-10)^2+(y-10)^2=100\)
A circle touches the \(y\)-axis at \((0,4)\) and cuts off a length of 6 on the \(x\)-axis. Find its radius. || \(5\)
end

# 4 | Circle Touching Given Lines
> Turn the word "touches" into an equation.
> Find circles that touch two or three given lines.
> Write all circles that touch a line at a given point.

## The one idea: distance equals radius
The radius to the point of contact is perpendicular to the tangent. So the perpendicular distance from the centre to a tangent is the radius. Almost every question of this lecture is solved by writing this fact once, twice or three times.

thm: Condition of tangency
The circle with centre \((h,k)\) and radius \(r\) touches \(ax+by+c=0\) exactly when
\[\frac{|ah+bk+c|}{\sqrt{a^2+b^2}}=r.\]
end

fig: l4a | The perpendicular from the centre to a tangent meets it at the point of contact and has length \(r\).

ex: Centre given
Find the circle with centre \((1,-2)\) that touches \(3x-4y+4=0\).
sol:
\(r=\frac{|3+8+4|}{5}=3\).
The circle is \((x-1)^2+(y+2)^2=9\).
end

## Touching two intersecting lines
A point at equal distances from two lines lies on one of the two **bisectors** of the angles between them. So the centre of a circle that touches both lines is on a bisector.

fig: l4b | The centres of the circles that touch two lines are on the angle bisectors.

For the lines \(a_1x+b_1y+c_1=0\) and \(a_2x+b_2y+c_2=0\) the centres satisfy
\[\frac{a_1x+b_1y+c_1}{\sqrt{a_1^2+b_1^2}}=\pm\frac{a_2x+b_2y+c_2}{\sqrt{a_2^2+b_2^2}}.\]

ex: Two tangents and a line for the centre
A circle touches \(3x+4y=1\) and \(4x-3y=7\), and its centre is on \(x-2y=3\). Find its centres and radii.
sol:
Equal distances: \(3h+4k-1=\pm(4h-3k-7)\).
With +: \(-h+7k+6=0\), so \(h=7k+6\). On \(h-2k=3\): \(5k=-3\), \(k=-\frac35\), \(h=\frac95\).
Then \(r=\frac15\left|\frac{27}{5}-\frac{12}{5}-1\right|=\frac25\).
With −: \(7h+k-8=0\). With \(h=2k+3\): \(15k+13=0\), \(k=-\frac{13}{15}\), \(h=\frac{19}{15}\).
Then \(r=\frac15\left|\frac{57}{15}-\frac{52}{15}-1\right|=\frac15\cdot\frac{2}{3}=\frac{2}{15}\).
The two circles have centres \(\left(\frac95,-\frac35\right)\), \(\left(\frac{19}{15},-\frac{13}{15}\right)\) and radii \(\frac25\), \(\frac2{15}\).
end

## Touching two parallel lines
If a circle touches two parallel lines, the distance between the lines is the **diameter**, and the centre is on the line midway between them.

fig: l4c | The distance between parallel tangents is \(2r\).

thm: Radius from two parallel tangents
If \(ax+by+c_1=0\) and \(ax+by+c_2=0\) both touch a circle, then
\[2r=\frac{|c_1-c_2|}{\sqrt{a^2+b^2}}.\]
end

ex: Parallel tangents
The lines \(3x-4y+4=0\) and \(6x-8y-7=0\) are tangents to the same circle. Find its radius.
sol:
Write the second line with the same coefficients: \(3x-4y-\frac72=0\).
\(2r=\frac{4+\frac72}{5}=\frac32\), so \(r=\frac34\).
end

note: Two easy mistakes
Make the coefficients of \(x\) and \(y\) equal before you use the formula. Do not forget to halve the distance.
end

## Touching three lines
Three lines that form a triangle are touched by **four** circles: the incircle, which is inside the triangle, and three excircles outside it. For the incircle, the centre is
\[I=\left(\frac{ax_1+bx_2+cx_3}{a+b+c},\ \frac{ay_1+by_2+cy_3}{a+b+c}\right),\]
where \(a,b,c\) are the sides opposite to the vertices \((x_1,y_1),(x_2,y_2),(x_3,y_3)\).

ex: Incircle of a right triangle
Find the incircle of the triangle formed by the axes and \(4x+3y=24\).
sol:
The vertices are \((0,0),(6,0),(0,8)\) and the sides are 6, 8 and 10.
The circle touches both axes in the first quadrant, so its centre is \((r,r)\).
In a right triangle, \(r=\frac{6+8-10}{2}=2\).
The incircle is \((x-2)^2+(y-2)^2=4\).
Check: the distance from \((2,2)\) to \(4x+3y=24\) is \(\frac{|8+6-24|}{5}=2\).
end

## All circles that touch a line at a given point
Suppose the circle touches the line \(L=0\) at the point \(P(x_1,y_1)\). The equation \((x-x_1)^2+(y-y_1)^2=0\) is a circle of radius 0 at \(P\). Add \(\lambda L\) to it.

thm: Family of circles that touch \(L=0\) at \((x_1,y_1)\)
\[(x-x_1)^2+(y-y_1)^2+\lambda L=0.\]
end

The reason is simple. On the line, \(L=0\), so the common points satisfy \((x-x_1)^2+(y-y_1)^2=0\). That gives only the point \(P\). A line that meets a circle at one point only is a tangent. One more condition gives \(\lambda\).

fig: l4d | Some circles that touch \(L=0\) at \(P\). Their centres are on the normal at \(P\).

ex: One member of the family
Find the circle that touches \(2x+3y+1=0\) at \((1,-1)\) and passes through \((2,3)\).
sol:
Family: \((x-1)^2+(y+1)^2+\lambda(2x+3y+1)=0\).
Put \((2,3)\): \(1+16+14\lambda=0\), so \(\lambda=-\frac{17}{14}\).
The circle is \(14(x-1)^2+14(y+1)^2-17(2x+3y+1)=0\), that is, \(14x^2+14y^2-62x-23y+11=0\).
end

You can solve the same question without the family. The centre is on the normal at \(P\) and on the perpendicular bisector of the chord joining \(P\) to the second point. Choose the way that needs less work.

ex: Using the normal
A circle touches \(x+y=2\) at \((1,1)\) and its centre is on \(2x+y=6\). Find the radius.
sol:
The normal at \((1,1)\) is perpendicular to \(x+y=2\), so it is \(y=x\).
It meets \(2x+y=6\) at \((2,2)\), which is the centre.
\(r=\sqrt{(2-1)^2+(2-1)^2}=\sqrt2\).
end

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

# 5 | Position of a Point
> Decide whether a point is inside, on or outside a circle without a drawing.
> Find the greatest and least distances from a point to a circle.
> Use the power of a point.

## One number tells the position
A point is inside, on or outside a circle when its distance from the centre is less than, equal to or greater than the radius. We can test this without a square root. For
\[S\equiv x^2+y^2+2gx+2fy+c,\]
let \(S_1\) be the value of \(S\) at \(P(x_1,y_1)\):
\[S_1=x_1^2+y_1^2+2gx_1+2fy_1+c.\]
Complete the squares:
\[S_1=(x_1+g)^2+(y_1+f)^2-(g^2+f^2-c)=CP^2-r^2.\]

thm: Position of a point
The point \((x_1,y_1)\) is
- **outside** the circle if \(S_1>0\),
- **on** the circle if \(S_1=0\),
- **inside** the circle if \(S_1<0\).
end

fig: l5a | \(S_1=CP^2-r^2\) is negative inside the circle, zero on it and positive outside it.

note: Check the coefficient first
\(S_1=CP^2-r^2\) needs the coefficients of \(x^2\) and \(y^2\) to be 1. A positive common factor does not change the sign of \(S_1\), but it changes its value.
end

ex: Three points
Where are \((1,2)\), \((3,-1)\) and \((6,4)\) with respect to \(x^2+y^2-4x-2y-11=0\)?
sol:
At \((1,2)\): \(1+4-4-4-11=-14<0\), inside.
At \((3,-1)\): \(9+1-12+2-11=-11<0\), inside.
At \((6,4)\): \(36+16-24-8-11=9>0\), outside.
end

ex: A range for a parameter
For which values of \(a\) does \((a,a+1)\) lie inside \(x^2+y^2=25\)?
sol:
\(a^2+(a+1)^2-25<0\) gives \(2a^2+2a-24<0\), that is, \(a^2+a-12<0\).
\((a+4)(a-3)<0\), so \(-4<a<3\).
end

## The nearest and the farthest point
Let the line through \(P\) and the centre \(C\) meet the circle at \(A\) and \(B\). One of these is the nearest point of the circle to \(P\) and the other is the farthest. The triangle inequality proves it: for any point \(Q\) of the circle, \(|CP-r|\le PQ\le CP+r\).

fig: l5b | From \(P\), the nearest point is \(A\) and the farthest point is \(B\). Both are on the line \(PC\).

thm: Greatest and least distance from a point to a circle
\[PQ_{\max}=CP+r,\qquad PQ_{\min}=|CP-r|.\]
end

The formula works inside and outside. From a point inside the circle, the least distance is \(r-CP\).

ex: Greatest and least distance
Find the greatest and the least distance of \((7,9)\) from the circle \(x^2+y^2-2x-2y-7=0\).
sol:
The centre is \((1,1)\) and \(r=\sqrt{1+1+7}=3\).
\(CP=\sqrt{36+64}=10\).
The greatest distance is 13 and the least is 7.
end

ex: The nearest point itself
Find the point of \(x^2+y^2=25\) that is nearest to \((9,12)\).
sol:
\(OP=15\) and \(r=5\). The nearest point \(A\) is on \(OP\) with \(OA:OP=5:15=1:3\).
So \(A=\left(\frac93,\frac{12}3\right)=(3,4)\).
end

An expression such as \((x-a)^2+(y-b)^2\) is only the square of the distance from \((a,b)\). When you see it with a circle, use this result and not calculus.

ex: An expression as a distance
If \(x^2+y^2=1\), find the greatest value of \(x^2+y^2-6x-8y+25\).
sol:
The expression is \((x-3)^2+(y-4)^2\), the square of the distance of \((x,y)\) from \((3,4)\).
The greatest distance is \(5+1=6\), so the greatest value is 36.
end

## The power of a point
Draw any line through \(P\) that cuts the circle at \(A\) and \(B\). The product \(PA\cdot PB\) does not depend on the line. Let us prove it. A point of the line at a directed distance \(t\) from \(P\) is \((x_1+t\cos\theta,\ y_1+t\sin\theta)\). Put it in \(S=0\):
\[t^2+2t\big[(x_1+g)\cos\theta+(y_1+f)\sin\theta\big]+S_1=0.\]
The product of the roots is \(S_1\), and \(\theta\) is not in it.

def: Power of a point
The number \(S_1=CP^2-r^2\) is the **power** of \(P\) with respect to the circle. It is positive outside, zero on the circle and negative inside. For every line through \(P\) that cuts the circle at \(A\) and \(B\), \(PA\cdot PB=|S_1|\).
end

fig: l5c | \(PA\cdot PB=PC\cdot PD=PT^2=S_1\) for a point outside the circle.

ex: Power of a point
A line through \(P(5,3)\) cuts \(x^2+y^2=9\) at \(A\) and \(B\). If \(PA=4\), where \(A\) is nearer to \(P\), find the length of the chord \(AB\).
sol:
\(PA\cdot PB=S_1=25+9-9=25\).
So \(PB=\frac{25}{4}\) and \(AB=PB-PA=\frac94\).
end

## Points in a region
The inequality \(S\le0\) describes a disc. Questions often join a disc with a half-plane. Draw both and treat each inequality separately. To count the points with integer coordinates in a disc, go through the possible values of \(x\) one by one.

ex: Counting integer points
How many points with integer coordinates satisfy \(x^2+y^2\le5\) and \(x+y>0\)?
sol:
\(x=0\): \(y=1,2\), 2 points.
\(x=1\): \(|y|\le2\) and \(y>-1\), so \(y=0,1,2\), 3 points.
\(x=2\): \(|y|\le1\) and \(y>-2\), so \(y=-1,0,1\), 3 points.
\(x=-1\): \(|y|\le2\) and \(y>1\), so \(y=2\), 1 point.
\(x=-2\): \(|y|\le1\) and \(y>2\), no point.
There are 9 points.
end

sum:
- \(S_1=CP^2-r^2\): negative inside, zero on, positive outside.
- Greatest distance \(CP+r\), least distance \(|CP-r|\).
- \(PA\cdot PB=|S_1|\) for every secant through \(P\).
- \((x-a)^2+(y-b)^2\) is the square of a distance.
end

pyq: JM20260405110 JM202304061104 JM201404091P18

try:
Is \((2,3)\) inside or outside \(2x^2+2y^2-4x+6y-9=0\)? || Outside
Find the least distance of \((1,1)\) from \(x^2+y^2=18\). || \(2\sqrt2\)
For which values of \(k\) is \((k,2)\) inside \(x^2+y^2-2x-4y-4=0\)? || \(-2<k<4\)
A chord through \((1,1)\) of \(x^2+y^2=11\) is divided by this point into parts, one of which is 2. Find the other part. || \(\frac92\)
end

# 6 | Line and Circle
> Decide whether a line cuts, touches or misses a circle.
> Find the length of a chord.
> Use the perpendicular from the centre to the chord.

## Three possible positions
Let \(d\) be the perpendicular distance from the centre to the line. Compare \(d\) with \(r\).

fig: l6a | \(d<r\): a secant. \(d=r\): a tangent. \(d>r\): no common point.

thm: Line and circle
- \(d<r\): the line cuts the circle at two points and is a **secant**.
- \(d=r\): the line touches the circle and is a **tangent**.
- \(d>r\): the line does not meet the circle.
end

There is an algebraic way as well. Put \(y=mx+c\) in the equation of the circle. A quadratic in \(x\) results, and its discriminant is positive, zero or negative in the three cases. For most questions the distance is much quicker. Use the quadratic when you need the points themselves, or the sum or product of their coordinates.

ex: Counting integers
For how many integers \(k\) does \(4x-3y=k\) cut \(x^2+y^2-2x+4y+1=0\) at two points?
sol:
The centre is \((1,-2)\) and \(r=2\).
\(d=\frac{|4+6-k|}{5}<2\) gives \(|k-10|<10\), so \(0<k<20\).
There are 19 integers.
end

## The length of a chord
The perpendicular from the centre bisects the chord. This gives a right triangle with sides \(d\), half the chord and \(r\).

fig: l6b | \(M\) is the midpoint of the chord \(AB\) and \(CM\perp AB\), so \(AM^2=r^2-d^2\).

thm: Length of a chord
\[AB=2\sqrt{r^2-d^2}.\]
end

ex: Length of a chord
Find the length of the chord that \(x+2y=5\) cuts off on \(x^2+y^2=9\).
sol:
\(d=\frac{5}{\sqrt5}=\sqrt5\).
\(AB=2\sqrt{9-5}=4\).
end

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

ex: The shortest chord through a point
Find the shortest chord of \(x^2+y^2-2x-24=0\) that passes through \((3,1)\).
sol:
The centre is \((1,0)\) and \(r=5\).
\(CP^2=4+1=5\).
The least length is \(2\sqrt{25-5}=4\sqrt5\).
Its slope is \(-2\), as the slope of \(CP\) is \(\frac12\). So its equation is \(2x+y=7\).
end

## The angle that a chord subtends
Let the chord \(AB\) subtend an angle \(2\alpha\) at the centre. In the right triangle \(CMA\),
\[d=r\cos\alpha,\qquad AB=2r\sin\alpha.\]
At any point of the major arc, the chord subtends the angle \(\alpha\), half the angle at the centre. Remember the two common cases: a chord equal to the radius subtends \(60^\circ\) at the centre, and a chord of length \(r\sqrt2\) subtends \(90^\circ\).

ex: Right angle at the centre
The line \(x+y=c\) cuts off a chord on \(x^2+y^2=8\) that subtends a right angle at the centre. Find \(c\).
sol:
\(2\alpha=90^\circ\), so \(d=r\cos45^\circ=2\sqrt2\cdot\frac1{\sqrt2}=2\).
\(\frac{|c|}{\sqrt2}=2\) gives \(c=\pm2\sqrt2\).
end

## A diameter of one circle as a chord of another
Suppose a diameter of a circle with centre \(C_1\) and radius \(r_1\) is a chord of a bigger circle with centre \(C_2\) and radius \(r_2\). Then \(C_1\) is the midpoint of that chord, so \(C_1C_2\) is perpendicular to it.

fig: l6c | \(AB\) is a diameter of the small circle and a chord of the large one.

\[r_2^2=r_1^2+C_1C_2^2.\]

ex: Diameter as a chord
A diameter of \(x^2+y^2-4x-2y-4=0\) is a chord of a circle with centre \((6,4)\). Find the radius of the second circle.
sol:
The first circle has centre \((2,1)\) and radius 3.
\(C_1C_2^2=16+9=25\).
\(r_2^2=9+25=34\), so \(r_2=\sqrt{34}\).
end

## Distances from a line to a circle
If a line does not meet the circle, the least distance between a point of the circle and the line is \(d-r\) and the greatest is \(d+r\).

ex: Nearest approach
Find the least distance between \(3x+4y=30\) and \(x^2+y^2=4\).
sol:
\(d=\frac{30}{5}=6\) and \(r=2\).
The least distance is \(6-2=4\).
end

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
> Write the tangent at a point, and the tangents with a given slope.
> Find the tangents from an outside point and their length.
> Write the normal and use the fact that it passes through the centre.

## The tangent at a point
Let \(P(x_1,y_1)\) be on \(x^2+y^2+2gx+2fy+c=0\). The centre is \(C(-g,-f)\), so the slope of \(CP\) is \(\frac{y_1+f}{x_1+g}\). The tangent is perpendicular to \(CP\):
\[y-y_1=-\frac{x_1+g}{y_1+f}(x-x_1).\]
Clear the fraction and use the fact that \(P\) is on the circle. The result is easy to remember.

thm: Tangent at \((x_1,y_1)\)
\[xx_1+yy_1+g(x+x_1)+f(y+y_1)+c=0.\]
For \(x^2+y^2=a^2\), it is \(xx_1+yy_1=a^2\).
In short, the tangent is \(T=0\). To get \(T\), replace \(x^2\) by \(xx_1\), \(y^2\) by \(yy_1\), \(2x\) by \(x+x_1\) and \(2y\) by \(y+y_1\).
end

fig: l7a | The tangent at \(P\) is perpendicular to the radius \(CP\). The normal at \(P\) passes through \(C\).

ex: Tangent at a point
Find the tangent to \(x^2+y^2-4x+2y-20=0\) at \((5,3)\).
sol:
Check the point: \(25+9-20+6-20=0\), so it is on the circle.
\(T=0\): \(5x+3y-2(x+5)+(y+3)-20=0\).
So \(3x+4y=27\).
end

On \(x^2+y^2=a^2\), the tangent at the point \((a\cos\theta,a\sin\theta)\) is \(x\cos\theta+y\sin\theta=a\). It meets the axes at \((a\sec\theta,0)\) and \((0,a\operatorname{cosec}\theta)\). This form is good for questions about the intercepts of a tangent.

ex: Least area with the axes
A tangent to \(x^2+y^2=9\) meets the positive axes at \(A\) and \(B\). Find the least area of triangle \(OAB\).
sol:
The tangent is \(x\cos\theta+y\sin\theta=3\).
Area \(=\frac12\cdot\frac{3}{\cos\theta}\cdot\frac{3}{\sin\theta}=\frac{9}{\sin2\theta}\).
It is least when \(\sin2\theta=1\). The least area is 9 square units.
end

## Tangents with a given slope
Take \(y=mx+k\) and the circle \(x^2+y^2=a^2\). Tangency needs \(\frac{|k|}{\sqrt{1+m^2}}=a\).

thm: Slope form
The tangents of slope \(m\) to \(x^2+y^2=a^2\) are
\[y=mx\pm a\sqrt{1+m^2}.\]
For \((x-h)^2+(y-k)^2=a^2\), they are \(y-k=m(x-h)\pm a\sqrt{1+m^2}\).
end

For each slope there are **two** parallel tangents, one on each side of the centre.

ex: Parallel to a given line
Find the tangents to \(x^2+y^2-2x-4y-4=0\) that are parallel to \(3x-4y=1\).
sol:
The centre is \((1,2)\) and \(r=3\). A parallel line is \(3x-4y+k=0\).
\(\frac{|3-8+k|}{5}=3\) gives \(k-5=\pm15\), so \(k=20\) or \(k=-10\).
The tangents are \(3x-4y+20=0\) and \(3x-4y-10=0\).
end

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
Let \(PT\) be a tangent from \(P(x_1,y_1)\) that touches the circle at \(T\). The angle \(CTP\) is \(90^\circ\), so \(PT^2=CP^2-r^2\). This is the number \(S_1\) of the last lectures.

thm: Length of the tangent
\[PT=\sqrt{S_1}=\sqrt{x_1^2+y_1^2+2gx_1+2fy_1+c}.\]
end

fig: l7b | \(PA=PB=\sqrt{S_1}\), and \(PC\) bisects the angle between the tangents.

The figure shows more. The right triangles \(PAC\) and \(PBC\) are congruent, so the two tangents are equal and \(PC\) bisects the angle between them. If the angle between the tangents is \(2\theta\),
\[\sin\theta=\frac{r}{CP},\qquad\tan\theta=\frac{r}{\sqrt{S_1}}.\]

ex: Length and angle
Tangents are drawn from \((7,1)\) to \(x^2+y^2=25\). Find their length and the angle between them.
sol:
\(S_1=49+1-25=25\), so the length is 5.
\(\tan\theta=\frac{r}{\sqrt{S_1}}=\frac55=1\), so \(\theta=45^\circ\).
The tangents are at right angles.
end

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

ex: Triangle formed by a tangent and a normal
The tangent and the normal to \(x^2+y^2=25\) at \((3,4)\) meet the \(x\)-axis at \(A\) and \(O\). Find the area of triangle \(OPA\), where \(P\) is \((3,4)\).
sol:
The normal is \(OP\) and the tangent is \(3x+4y=25\), which meets the \(x\)-axis at \(A\left(\frac{25}3,0\right)\).
Area \(=\frac12\cdot OA\cdot4=\frac12\cdot\frac{25}{3}\cdot4=\frac{50}{3}\) square units.
end

## The two tests for a tangent, side by side
note: Which form should I use?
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

# 9 | Chord of Contact
> Write the chord of contact of a point without finding the points of contact.
> Find its length and the area of the triangle that it forms with the tangents.
> Write the pair of tangents and the director circle.

## What it is
Two tangents from an outside point \(P\) touch the circle at \(A\) and \(B\). The line \(AB\) is called the chord of contact of \(P\).

def: Chord of contact
The **chord of contact** of an outside point \(P\) is the chord that joins the points of contact of the two tangents from \(P\).
end

fig: l9a | \(AB\) is the chord of contact of \(P\). It is perpendicular to \(CP\).

We need not find \(A\) and \(B\). Let \(P=(x_1,y_1)\) and the circle be \(x^2+y^2=a^2\). The tangent at \(A(x',y')\) is \(xx'+yy'=a^2\) and it passes through \(P\), so \(x_1x'+y_1y'=a^2\). In the same way \(x_1x''+y_1y''=a^2\) for \(B(x'',y'')\). So both \(A\) and \(B\) are on the line \(xx_1+yy_1=a^2\). There is only one line through \(A\) and \(B\), and this is it.

thm: Equation of the chord of contact
For the point \((x_1,y_1)\) **outside** the circle, the chord of contact is
\[T=0,\quad\text{that is,}\quad xx_1+yy_1+g(x+x_1)+f(y+y_1)+c=0.\]
end

note: The same expression, two meanings
\(T=0\) is the **tangent** when the point is on the circle, and the **chord of contact** when the point is outside it. First test the point with \(S_1\).
end

ex: Writing the chord of contact
Find the chord of contact of \((4,3)\) with respect to \(x^2+y^2-2x-4=0\).
sol:
\(S_1=16+9-8-4=13>0\), so the point is outside.
\(T=0\): \(4x+3y-(x+4)-4=0\), so \(3x+3y=8\).
end

ex: Going backwards
The tangents to \(x^2+y^2=12\) at the ends of the chord \(2x+y=4\) meet at \(P\). Find \(P\).
sol:
Let \(P=(\alpha,\beta)\). Its chord of contact is \(\alpha x+\beta y=12\).
This is the same line as \(2x+y=4\), so \(\frac{\alpha}{2}=\frac{\beta}{1}=\frac{12}{4}=3\).
\(P=(6,3)\).
end

## Lengths and areas
Let \(L=\sqrt{S_1}\) be the length of the tangent and \(r\) the radius. In the right triangle \(CAP\), \(AM\) is the altitude to the hypotenuse \(CP\), and \(CP=\sqrt{L^2+r^2}\). The area of the triangle written in two ways gives \(AM\cdot CP=L\cdot r\).

fig: l9b | \(AM\) is the altitude of the right triangle \(CAP\), and \(AB=2AM\).

thm: Results for the tangents from \(P\)
\[AB=\frac{2Lr}{\sqrt{L^2+r^2}},\qquad \text{area of }PAB=\frac{rL^3}{L^2+r^2},\qquad \tan\theta=\frac rL,\]
where \(2\theta\) is the angle between the tangents. The area of the quadrilateral \(PACB\) is \(rL\).
end

The area follows from \(PM=\frac{L^2}{\sqrt{L^2+r^2}}\) and area \(=\frac12\cdot AB\cdot PM\).

ex: Length and area
Tangents \(PA\) and \(PB\) are drawn from \(P(5,0)\) to \(x^2+y^2=9\). Find \(AB\), the area of \(PAB\) and the area of \(PAOB\).
sol:
\(L^2=25-9=16\), so \(L=4\). Also \(r=3\) and \(\sqrt{L^2+r^2}=5\).
\(AB=\frac{2\cdot4\cdot3}{5}=\frac{24}{5}\).
Area of \(PAB=\frac{3\cdot64}{25}=\frac{192}{25}\).
Area of \(PAOB=rL=12\).
end

## The circle through \(P,A,B\)
The angles \(CAP\) and \(CBP\) are right angles. So \(A\) and \(B\) are on the circle with \(CP\) as diameter.

thm: Circumcircle of triangle \(PAB\)
The circle through \(P\) and the two points of contact has \(CP\) as a diameter, so it passes through the centre \(C\) as well. Its radius is \(\frac{CP}{2}\).
end

fig: l9c | The circle through \(P,A,B\) has \(CP\) as diameter.

ex: Circumcircle of the triangle
Tangents from \((4,-2)\) touch \(x^2+y^2-4x-8y+4=0\) at \(A\) and \(B\). Find the circumcentre of triangle \(PAB\).
sol:
The centre of the circle is \((2,4)\).
The circumcentre is the midpoint of \(CP\): \(\left(\frac{2+4}2,\frac{4-2}2\right)=(3,1)\).
end

## The pair of tangents in one equation
Sometimes we need both tangents in one equation, for example to find the angle between them.

thm: Pair of tangents
The combined equation of the tangents from \((x_1,y_1)\) to \(S=0\) is
\[S\,S_1=T^2.\]
end

ex: Pair of tangents
Find the combined equation of the tangents from \((0,4)\) to \(x^2+y^2=8\), and the angle between them.
sol:
\(S_1=16-8=8\) and \(T=4y-8\).
\(8(x^2+y^2-8)=16(y-2)^2\), so \(x^2+y^2-8=2y^2-8y+8\).
This is \(x^2-y^2+8y-16=0\), that is, \(x^2=(y-4)^2\).
The tangents are \(y-4=\pm x\), and they are perpendicular.
end

## The director circle
From where do we see a circle at a right angle? If the tangents from \(P\) are perpendicular, \(PACB\) is a square of side \(r\) and \(CP=r\sqrt2\). So \(P\) moves on a circle.

thm: Director circle
The locus of the points from which the two tangents to a circle are perpendicular is a circle with the same centre and radius \(r\sqrt2\). For \(x^2+y^2=a^2\), it is \(x^2+y^2=2a^2\).
end

fig: l9d | Tangents from any point of the dashed director circle are at right angles.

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

# 10 | Chord With a Given Midpoint
> Write a chord when its midpoint is known.
> Find the locus of the midpoints of a set of chords.
> Decide when two chords from a point can be bisected by a line.

## The equation of the chord
Let \(M(x_1,y_1)\) be the midpoint of a chord. The line \(CM\) is perpendicular to the chord. For \(x^2+y^2=a^2\), the slope of \(CM\) is \(\frac{y_1}{x_1}\), so the chord is
\[y-y_1=-\frac{x_1}{y_1}(x-x_1)\ \Rightarrow\ xx_1+yy_1=x_1^2+y_1^2.\]
Subtract \(a^2\) from both sides: the left side becomes \(T\) and the right side becomes \(S_1\).

thm: Chord with midpoint \((x_1,y_1)\)
\[T=S_1.\]
That is, \(xx_1+yy_1+g(x+x_1)+f(y+y_1)+c=x_1^2+y_1^2+2gx_1+2fy_1+c\).
end

fig: l10a | A chord is perpendicular to the line that joins its midpoint \(M\) to the centre.

note: Three uses of \(T\)
\(T=0\) with the point on the circle is the tangent. \(T=0\) with the point outside is the chord of contact. \(T=S_1\) with the point inside is the chord bisected at that point.
end

ex: Chord bisected at a point
Find the chord of \(x^2+y^2-6x+2y-6=0\) that is bisected at \((1,1)\), and its length.
sol:
\(T=S_1\): \(x+y-3(x+1)+(y+1)-6=1+1-6+2-6\).
\(-2x+2y-8=-8\), so \(y=x\).
The centre is \((3,-1)\) and \(r=4\). \(CM^2=4+4=8\).
Length \(=2\sqrt{16-8}=4\sqrt2\).
end

## The locus of midpoints
Let the midpoint be \((h,k)\). Write the chord as \(T=S_1\), use the condition that is given and at the end replace \((h,k)\) by \((x,y)\).

There are two common conditions.

**Condition 1: the chord passes through a fixed point \(P\).** Then \(\angle CMP=90^\circ\), so \(M\) is on the circle with \(CP\) as diameter.

fig: l10b | Midpoints of the chords through \(P\) lie on the circle on \(CP\) as diameter.

thm: Midpoints of the chords through \(P\)
The locus of the midpoints of all chords through a fixed point \(P\) is the circle on \(CP\) as diameter. If \(P\) is outside the given circle, take only the part inside it.
end

ex: Chords through a fixed point
Find the locus of the midpoints of the chords of \(x^2+y^2=16\) that pass through \((2,-2)\).
sol:
The midpoint \((h,k)\) satisfies \(T=S_1\): \(hx+ky=h^2+k^2\).
The chord passes through \((2,-2)\): \(2h-2k=h^2+k^2\).
The locus is \(x^2+y^2-2x+2y=0\), the circle on the segment from \((0,0)\) to \((2,-2)\) as diameter.
end

**Condition 2: the chord has a fixed length, or subtends a fixed angle at the centre.** Then its distance from the centre is fixed, so \(M\) moves on a **concentric** circle.

fig: l10c | Chords that subtend the same angle \(2\alpha\) at the centre touch a concentric circle at their midpoints.

thm: Midpoints of chords of a fixed length or angle
If the chord has length \(2l\), the locus of its midpoint is the concentric circle of radius \(\sqrt{r^2-l^2}\). If the chord subtends the angle \(2\alpha\) at the centre, the radius is \(r\cos\alpha\).
end

ex: Chords that subtend a right angle at the centre
Find the locus of the midpoints of the chords of \(x^2+y^2-2x+4y-13=0\) that subtend \(90^\circ\) at the centre.
sol:
The centre is \((1,-2)\) and \(r^2=1+4+13=18\).
The midpoint is at the distance \(r\cos45^\circ=3\sqrt2\cdot\frac1{\sqrt2}=3\) from the centre.
The locus is \((x-1)^2+(y+2)^2=9\).
end

**A harder condition: the chord subtends a right angle at a point \(A\) that is not the centre.** The midpoint of the hypotenuse of a right triangle is equidistant from its three vertices. So \(MA\) is half the chord, and \(MA^2=r^2-CM^2\).

ex: Right angle at another point
Chords of \(x^2+y^2=10\) subtend a right angle at \((2,0)\). Find the locus of their midpoints.
sol:
Let \(M=(h,k)\). Then \(MA^2=r^2-OM^2\):
\((h-2)^2+k^2=10-h^2-k^2\).
\(2h^2+2k^2-4h-6=0\).
The locus is \(x^2+y^2-2x-3=0\), a circle with centre \((1,0)\) and radius 2.
end

## Two chords from one point bisected by a line
Take a point \(P\) **on** the circle and a line. How many chords through \(P\) have their midpoint on the line? By Condition 1, the midpoints of the chords through \(P\) are on the circle with \(CP\) as diameter. So the question is only this: in how many points does the line cut that smaller circle? The point \(P\) itself must not be counted.

fig: l10d | The midpoints of the chords from \(P\) are on the smaller circle. The line cuts it twice, so two chords are bisected.

ex: Two chords bisected by an axis
\(P(p,q)\), \(pq\neq0\), is on the circle \(x^2+y^2-px-qy=0\). Show that two different chords from \(P\) are bisected by the \(x\)-axis exactly when \(p^2>8q^2\).
sol:
Let the midpoint be \((t,0)\). The other end of the chord is \((2t-p,-q)\).
It is on the circle: \((2t-p)^2+q^2-p(2t-p)+q^2=0\).
So \(4t^2-6pt+2p^2+2q^2=0\), that is, \(2t^2-3pt+p^2+q^2=0\).
Two different values of \(t\) need \(9p^2-8(p^2+q^2)>0\), so \(p^2>8q^2\).
end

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

# 11 | Two Circles and Common Tangents
> Decide how two circles are placed from their centres and radii.
> Count the common tangents.
> Find the equations and the lengths of the common tangents.

## Compare the distance with the radii
Two numbers decide everything: the distance \(d=C_1C_2\) between the centres, and the radii \(r_1,r_2\) through \(r_1+r_2\) and \(|r_1-r_2|\).

fig: l11a | The five positions of two circles, from separate to one inside the other.

thm: Position of two circles and number of common tangents
- \(d>r_1+r_2\): separate, **4** common tangents.
- \(d=r_1+r_2\): they touch externally, **3** common tangents.
- \(|r_1-r_2|<d<r_1+r_2\): they cut at two points, **2** common tangents.
- \(d=|r_1-r_2|\neq0\): they touch internally, **1** common tangent.
- \(d<|r_1-r_2|\): one is inside the other, **no** common tangent.
end

Do not learn this as a list. Draw the picture and count the lines. Two circles cut at two points exactly when \(r_1,r_2,d\) are the sides of a triangle, and that is the triangle inequality.

ex: How are they placed?
Find the number of common tangents of \(x^2+y^2=4\) and \(x^2+y^2-6x-8y+16=0\).
sol:
\(C_1(0,0),\ r_1=2\). \(C_2(3,4),\ r_2=\sqrt{9+16-16}=3\).
\(d=5=r_1+r_2\). They touch externally, so there are 3 common tangents.
end

ex: Two points of intersection
For which values of \(r\) do \((x-1)^2+(y-3)^2=r^2\) and \(x^2+y^2-8x+2y+8=0\) cut at two points?
sol:
\(C_1(1,3)\). \(C_2(4,-1),\ r_2=\sqrt{16+1-8}=3\). \(d=\sqrt{9+16}=5\).
\(|r-3|<5<r+3\) gives \(-2<r<8\) and \(r>2\).
So \(2<r<8\).
end

## The point of contact
When two circles touch, their centres and the point of contact are in one line.

- Touching externally: the point of contact divides \(C_1C_2\) **internally** in the ratio \(r_1:r_2\).
- Touching internally: it divides \(C_1C_2\) **externally** in the ratio \(r_1:r_2\).

ex: Point of contact
Find the point of contact of the two circles in the first example above.
sol:
It divides the join of \((0,0)\) and \((3,4)\) internally in the ratio \(2:3\).
The point is \(\left(\frac{6}{5},\frac{8}{5}\right)\).
end

The common tangent at the point of contact is \(S_1-S_2=0\), where \(S_1=0\) and \(S_2=0\) are the equations of the two circles with the coefficients of \(x^2\) equal to 1. We will prove this in the next lecture.

ex: Tangent at the point of contact
Find the common tangent of \(x^2+y^2=4\) and \(x^2+y^2-6x-8y+16=0\) at their point of contact.
sol:
Subtract: \(6x+8y-20=0\), so \(3x+4y=10\).
Check: its distance from \((0,0)\) is 2, which is \(r_1\).
end

## Direct and transverse common tangents
def: Two kinds of common tangents
A **direct** common tangent has both circles on the same side. A **transverse** common tangent passes between them, so the circles are on opposite sides.
end

fig: l11b | The direct tangents meet at \(D\) and the transverse tangents meet at \(I\). Both points are on the line of centres.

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
Draw through one centre a parallel to the tangent. A right triangle with hypotenuse \(d\) appears.

fig: l11c | \(C_1N\) is parallel to the direct tangent \(AB\), so \(AB^2=d^2-(r_1-r_2)^2\).

thm: Lengths
\[\text{direct}=\sqrt{d^2-(r_1-r_2)^2},\qquad\text{transverse}=\sqrt{d^2-(r_1+r_2)^2}.\]
end

ex: Both lengths
Two circles of radii 11 and 4 have centres 25 units apart. Find the lengths of the direct and the transverse common tangents.
sol:
Direct: \(\sqrt{25^2-7^2}=\sqrt{576}=24\).
Transverse: \(\sqrt{25^2-15^2}=\sqrt{400}=20\).
end

If the circles touch externally, \(d=r_1+r_2\) and the direct tangent has length \(2\sqrt{r_1r_2}\). This small result solves many questions on circles that rest on a line.

ex: Three circles on a line
Circles of radii 9 and 4 touch each other externally and both touch a line. A third, smaller circle touches the line and both circles. Find its radius \(r\).
sol:
Let the points of contact with the line be \(A,B\) and, between them, \(N\) for the third circle.
\(AB=2\sqrt{9\cdot4}=12\), \(AN=2\sqrt{9r}=6\sqrt r\) and \(NB=2\sqrt{4r}=4\sqrt r\).
\(6\sqrt r+4\sqrt r=12\), so \(\sqrt r=\frac65\) and \(r=\frac{36}{25}\).
end

fig: l11d | \(AN+NB=AB\) for three circles that rest on one line.

## Distance between two circles
If the circles are separate, the least distance between a point of one and a point of the other is \(d-r_1-r_2\) and the greatest is \(d+r_1+r_2\). If one circle is inside the other, the least distance is \(|r_1-r_2|-d\).

sum:
- Compare \(d\) with \(r_1+r_2\) and with \(|r_1-r_2|\).
- Common tangents: 4, 3, 2, 1, 0 as the circles come closer.
- Direct tangents meet at the external division point, transverse ones at the internal one.
- Lengths: \(\sqrt{d^2-(r_1\mp r_2)^2}\).
- Touching externally: direct tangent \(=2\sqrt{r_1r_2}\).
end

pyq: JM20230415198 JM201404060P77 JM20240201181

try:
Find the number of common tangents of \(x^2+y^2=1\) and \(x^2+y^2-2x-6y+6=0\). || \(4\)
The circles \(x^2+y^2=9\) and \(x^2+y^2-8x+c=0\) touch externally. Find \(c\). || \(15\)
Find the least distance between a point of \(x^2+y^2=1\) and a point of \((x-6)^2+(y-8)^2=9\). || \(6\)
Two circles of radii 4 and 1 touch externally. Find the length of their direct common tangent. || \(4\)
end

# 12 | Common Chord and Family of Circles
> Find the common chord of two circles, and its length.
> Write all circles through the common points of two circles, or of a circle and a line.
> Use the radical axis and the condition for circles to cut at right angles.

## The common chord
Let two circles, with the coefficients of \(x^2\) equal to 1, be
\[S\equiv x^2+y^2+2g_1x+2f_1y+c_1=0,\qquad S'\equiv x^2+y^2+2g_2x+2f_2y+c_2=0.\]
A common point satisfies both equations, so it satisfies \(S-S'=0\) as well. The square terms cancel, and what is left is a line. It passes through both common points, so it is the common chord.

thm: Common chord
\[S-S'=2(g_1-g_2)x+2(f_1-f_2)y+c_1-c_2=0.\]
It is perpendicular to the line of centres. If the circles touch, the same equation is their common tangent at the point of contact.
end

fig: l12a | The line of centres bisects the common chord \(PQ\) at right angles.

The length comes from the chord formula: \(PQ=2\sqrt{r_1^2-d_1^2}\), where \(d_1\) is the distance of \(C_1\) from the chord.

ex: Length of the common chord
Find the length of the common chord of \(x^2+y^2=25\) and \(x^2+y^2-8x-6y+15=0\).
sol:
Common chord: \(S-S'=0\) gives \(8x+6y-40=0\), so \(4x+3y=20\).
Its distance from \((0,0)\) is \(\frac{20}{5}=4\).
\(PQ=2\sqrt{25-16}=6\).
end

If the radii at \(P\) are perpendicular, triangle \(C_1PC_2\) is right-angled at \(P\), and half the common chord is the altitude to \(C_1C_2\). Then \(PQ=\frac{2r_1r_2}{\sqrt{r_1^2+r_2^2}}\).

ex: Bisecting a circumference
The circle \(x^2+y^2-2x-6y+k=0\) bisects the circumference of \(x^2+y^2-4x+2y-4=0\). Find \(k\).
sol:
The common chord must be a **diameter** of the second circle, so it passes through the centre \((2,-1)\).
Common chord: \(2x-8y+k+4=0\).
Put \((2,-1)\): \(4+8+k+4=0\), so \(k=-16\).
The first circle is real, as \(1+9+16>0\).
end

## Family of circles
def: Family of circles
A **family** is a set of circles given by one equation with a parameter \(\lambda\). Each value of \(\lambda\) gives one circle, and all of them share a property.
end

**Circle and line.** The circles through the common points of \(S=0\) and the line \(L=0\) are \(S+\lambda L=0\).

**Two circles.** The circles through the common points of \(S=0\) and \(S'=0\) are \(S+\lambda S'=0\), \(\lambda\neq-1\). For \(\lambda=-1\) the equation is the common chord. It is often easier to use \(S+\lambda(S-S')=0\), because the coefficient of \(x^2\) stays 1.

fig: l12b | All circles \(S+\lambda L=0\) pass through the same two points \(P\) and \(Q\).

The reason is the one used before. At a common point, both expressions are zero, so the sum is zero for every \(\lambda\). One more condition gives \(\lambda\), and we never need the common points.

ex: Circle through three known places
Find the circle that passes through the common points of \(x^2+y^2-4=0\) and \(x+y=1\), and through the origin.
sol:
Family: \(x^2+y^2-4+\lambda(x+y-1)=0\).
Put \((0,0)\): \(-4-\lambda=0\), so \(\lambda=-4\).
The circle is \(x^2+y^2-4x-4y=0\).
end

ex: The common chord as diameter
Find the circle whose diameter is the chord that \(x-y+2=0\) cuts off on \(x^2+y^2=10\).
sol:
Family: \(x^2+y^2-10+\lambda(x-y+2)=0\), with centre \(\left(-\frac\lambda2,\frac\lambda2\right)\).
The chord is a diameter, so the centre is on it: \(-\frac\lambda2-\frac\lambda2+2=0\), so \(\lambda=2\).
The circle is \(x^2+y^2+2x-2y-6=0\).
end

note: Of all circles through two points, the smallest has the chord as diameter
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

## The radical axis
What does \(S-S'=0\) mean when the circles do not meet? The line still exists. At a point \((x,y)\) of it, \(S=S'\), so the powers of the point with respect to the two circles are equal.

def: Radical axis
The **radical axis** of two circles is the locus of the points that have equal powers with respect to both. Its equation is \(S-S'=0\). From every point of it outside the circles, the tangents to the two circles are equal.
end

fig: l12c | Tangents from a point of the radical axis to the two circles are equal.

- It is perpendicular to the line of centres.
- If the circles cut, it is the common chord. If they touch, it is the common tangent at the point of contact.
- Concentric circles have no radical axis.
- It bisects every direct common tangent.

The radical axes of three circles, taken in pairs, meet at one point if the centres are not in a line. This is the **radical centre**. The tangents from it to the three circles are equal.

ex: Radical centre
Find the point from which the tangents to \(x^2+y^2=1\), \(x^2+y^2-8x+15=0\) and \(x^2+y^2+10y+24=0\) are equal, and their length.
sol:
First − second: \(8x-16=0\), so \(x=2\).
First − third: \(-10y-25=0\), so \(y=-\frac52\).
The point is \(\left(2,-\frac52\right)\).
Length \(=\sqrt{4+\frac{25}{4}-1}=\frac{\sqrt{37}}{2}\).
end

## Circles that cut at right angles
The angle between two circles is the angle between their tangents at a common point. If it is \(90^\circ\), the circles are **orthogonal**. Each tangent then passes through the centre of the other circle, so \(C_1P\perp C_2P\) and
\[C_1C_2^2=r_1^2+r_2^2.\]

fig: l12d | Orthogonal circles: the radii to a common point are perpendicular.

Put the centres and radii in this equation: \((g_1-g_2)^2+(f_1-f_2)^2=g_1^2+f_1^2-c_1+g_2^2+f_2^2-c_2\).

thm: Condition for orthogonal circles
\[2g_1g_2+2f_1f_2=c_1+c_2.\]
end

ex: Orthogonal to a given circle
Find \(k\) if \(x^2+y^2-4x+6y+k=0\) and \(x^2+y^2+2x-2y-7=0\) are orthogonal.
sol:
\(g_1=-2,\ f_1=3,\ c_1=k\) and \(g_2=1,\ f_2=-1,\ c_2=-7\).
\(2(-2)(1)+2(3)(-1)=k-7\), so \(-10=k-7\) and \(k=-3\).
end

ex: Orthogonal circle through a point
A circle passes through the origin, has its centre on \(x+y=4\) and is orthogonal to \(x^2+y^2-4x+2y+4=0\). Find it.
sol:
Let it be \(x^2+y^2+2gx+2fy=0\), since it passes through the origin.
Centre on the line: \(-g-f=4\).
Orthogonal: \(2g(-2)+2f(1)=0+4\), so \(f-2g=2\).
Adding \(g+f=-4\) and solving, \(3g=-6\), so \(g=-2\) and \(f=-2\).
The circle is \(x^2+y^2-4x-4y=0\).
end

sum:
- Common chord or radical axis: \(S-S'=0\), with the coefficients of \(x^2\) equal to 1.
- Length of the common chord: \(2\sqrt{r_1^2-d_1^2}\).
- Families: \(S+\lambda L=0\) and \(S+\lambda S'=0\).
- Smallest circle through two common points: the common chord is a diameter.
- Orthogonal: \(2g_1g_2+2f_1f_2=c_1+c_2\).
end

pyq: JM20200904294 JM201901121P77 JA20140000111M10Q05

try:
Find the common chord of \(x^2+y^2+4x-2y=5\) and \(x^2+y^2+2x+4y=1\). || \(x-3y=2\)
Find the circle through the common points of \(x^2+y^2=9\) and \(x+y=1\) that passes through \((3,4)\). || \(3x^2+3y^2-8x-8y-19=0\)
Find \(k\) if \(x^2+y^2=4\) and \(x^2+y^2-6x+k=0\) are orthogonal. || \(k=4\)
Two circles of radii 6 and 8 cut at right angles. Find the length of their common chord. || \(\frac{48}{5}\)
end

# 14 | Locus Problems on Circles
> Find a locus in five clear steps.
> Recognise when a locus is a circle.
> Find the locus of the centre of a circle that touches given circles and lines.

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

ex: The basic method
A point moves so that the sum of the squares of its distances from \((2,0)\) and \((-2,0)\) is 26. Find its locus.
sol:
Let the point be \((h,k)\). Then \((h-2)^2+k^2+(h+2)^2+k^2=26\).
\(2h^2+2k^2+8=26\), so \(h^2+k^2=9\).
The locus is \(x^2+y^2=9\).
end

## Four conditions that give a circle
**1. A fixed distance from a fixed point.** This is the definition.

**2. A fixed segment seen at a right angle.** If \(\angle APB=90^\circ\), then \(P\) is on the circle with \(AB\) as diameter, except \(A\) and \(B\).

**3. A fixed sum of squares of distances.** If \(PA^2+PB^2+\dots\) is constant, the locus is a circle whose centre is the centroid of the fixed points.

**4. A fixed ratio of distances.** Let \(PA=n\,PB\) with \(n\neq1\).

thm: Circle of Apollonius
If \(PA:PB=n:1\) with \(n\neq1\), the locus of \(P\) is a circle. A diameter of it joins the points that divide \(AB\) internally and externally in the ratio \(n:1\). If \(n=1\), the locus is the perpendicular bisector of \(AB\).
end

fig: l14a | \(PA=2PB\) for every point \(P\) of the circle. \(D\) and \(E\) divide \(AB\) internally and externally in the ratio \(2:1\).

ex: A fixed ratio
Find the locus of \(P\) if \(PA=2PB\), where \(A=(0,0)\) and \(B=(3,0)\).
sol:
\(h^2+k^2=4\left[(h-3)^2+k^2\right]\).
\(3h^2+3k^2-24h+36=0\).
The locus is \(x^2+y^2-8x+12=0\), a circle with centre \((4,0)\) and radius 2. Its diameter joins \((2,0)\) and \((6,0)\).
end

## A point that depends on a point of a circle
Suppose \(Q\) moves on a circle and \(P\) divides \(AQ\) in a fixed ratio, where \(A\) is fixed. Write \(Q\) in terms of \(P\) and put it in the circle. The locus is always a circle: the first circle, made smaller or larger from \(A\).

fig: l14b | \(P\) is the midpoint of \(AQ\). The locus of \(P\) is a circle of half the radius.

thm: Shrinking a circle towards a point
If \(AP:AQ=t:1\) and \(Q\) moves on a circle with centre \(C\) and radius \(r\), then \(P\) moves on a circle of radius \(t\,r\). Its centre \(C'\) divides \(AC\) so that \(AC':AC=t:1\).
end

ex: Dividing a segment
\(Q\) moves on \(x^2+y^2=9\) and \(A\) is \((6,3)\). \(P\) divides \(AQ\) in the ratio \(AP:PQ=1:2\). Find the locus of \(P\).
sol:
Here \(t=\frac13\).
\(C'\) is one third of the way from \(A(6,3)\) to \(C(0,0)\), so \(C'=(4,2)\). The radius is \(\frac13\times3=1\).
The locus is \((x-4)^2+(y-2)^2=1\).
end

## Removing a parameter
When the moving point is given through an angle \(\theta\), get \(\cos\theta\) and \(\sin\theta\) alone and use \(\cos^2\theta+\sin^2\theta=1\).

ex: Intercepts of a tangent
A tangent to \(x^2+y^2=4\) meets the axes at \(A\) and \(B\). The rectangle \(OAPB\) is completed. Find the locus of \(P\).
sol:
The tangent is \(x\cos\theta+y\sin\theta=2\), so \(A\left(\frac{2}{\cos\theta},0\right)\) and \(B\left(0,\frac{2}{\sin\theta}\right)\).
\(P=(h,k)\) with \(\cos\theta=\frac2h\) and \(\sin\theta=\frac2k\).
Square and add: \(\frac4{h^2}+\frac4{k^2}=1\).
The locus is \(4(x^2+y^2)=x^2y^2\).
end

ex: A line of fixed length
The ends \(A\) and \(B\) of a rod of length 10 move on the \(x\)-axis and the \(y\)-axis. Find the locus of the midpoint of the rod.
sol:
The angle \(AOB\) is \(90^\circ\), so the midpoint \(M\) of the hypotenuse is at the distance \(\frac{10}{2}=5\) from \(O\).
The locus is \(x^2+y^2=25\).
end

## The locus of a centre
Let a moving circle have centre \(P(h,k)\) and radius \(\rho\). Write each contact as an equation:

- it touches the \(x\)-axis: \(\rho=|k|\); it touches the \(y\)-axis: \(\rho=|h|\);
- it touches a fixed circle \((C,r)\) externally: \(PC=\rho+r\);
- it is inside a fixed circle \((C,r)\) and touches it: \(PC=r-\rho\).

Then remove \(\rho\).

fig: l14c | The centres of the circles that touch the \(x\)-axis and the given circle externally are on a parabola.

ex: Touching a circle and an axis
A circle touches \(x^2+y^2-4y+3=0\) externally and also touches the \(x\)-axis, on the same side as the given circle. Find the locus of its centre.
sol:
The given circle has centre \((0,2)\) and radius 1.
\(\rho=k\) and \(PC=k+1\): \(h^2+(k-2)^2=(k+1)^2\).
\(h^2=6k-3\).
The locus is the parabola \(x^2=6\left(y-\frac12\right)\).
end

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

pyq: JM201904091P58 JM20210318249 JA20160000111M10Q05

try:
Find the locus of a point whose distance from \((3,0)\) is twice its distance from the origin. || \(x^2+y^2+2x-3=0\)
\(Q\) moves on \(x^2+y^2=16\) and \(A\) is \((4,0)\). Find the locus of the midpoint of \(AQ\). || \((x-2)^2+y^2=4\)
Find the locus of the centre of a circle of radius 2 that touches \(x^2+y^2=9\) externally. || \(x^2+y^2=25\)
A circle passes through \((0,1)\) and touches the \(x\)-axis. Find the locus of its centre. || \(x^2=2y-1\)
end
