# 2 | Distance, Section Formula and Area
> Use the distance formula to find lengths and to name a figure.
> Divide a segment in any ratio, inside or outside.
> Find areas, and test whether three points are in one line.
> Compare areas without finding any coordinates.

## The distance between two points
Coordinates turn geometry into algebra. A point becomes a pair of numbers, and the first thing we need is the length between two such pairs.

Let \(A(x_1,y_1)\) and \(B(x_2,y_2)\) be two points. Draw a line through \(A\) parallel to the \(x\)-axis and a line through \(B\) parallel to the \(y\)-axis. They meet at \(N(x_2,y_1)\), and the angle at \(N\) is a right angle. The legs are \(AN=|x_2-x_1|\) and \(NB=|y_2-y_1|\). The theorem of Pythagoras gives the length of \(AB\).

fig: l2a | The legs of the right triangle \(ANB\) are \(|x_2-x_1|\) and \(|y_2-y_1|\).

thm: Distance formula
\[AB=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}.\]
The distance of \((x,y)\) from the origin is \(\sqrt{x^2+y^2}\).
end

The order of the points does not matter, because both differences are squared.

Many questions give four points in order and ask what figure they form. Look at the sides and at the diagonals:

- **Parallelogram**: the diagonals have the same midpoint.
- **Rectangle**: a parallelogram whose diagonals are equal.
- **Rhombus**: a parallelogram with two adjacent sides equal.
- **Square**: a parallelogram with equal diagonals and two adjacent sides equal.

ex: Naming a figure
What figure do the points \(A(0,-1)\), \(B(2,1)\), \(C(0,3)\), \(D(-2,1)\) form, in this order?
sol:
The midpoint of \(AC\) is \((0,1)\) and the midpoint of \(BD\) is \((0,1)\). So \(ABCD\) is a parallelogram.
\(AB=\sqrt{4+4}=2\sqrt2\) and \(BC=\sqrt{4+4}=2\sqrt2\). Two adjacent sides are equal.
\(AC=4\) and \(BD=4\). The diagonals are equal.
So \(ABCD\) is a square.
end

## The section formula
Suppose \(P(x,y)\) lies on the segment \(AB\) and \(AP:PB=m:n\). How do we find \(P\)?

fig: l2b | Triangles \(AMP\) and \(PNB\) are similar, so the horizontal legs are in the ratio \(m:n\).

The right triangles \(AMP\) and \(PNB\) in the figure have equal angles, so they are similar. Therefore
\[\frac{x-x_1}{x_2-x}=\frac{AP}{PB}=\frac mn\ \Rightarrow\ nx-nx_1=mx_2-mx\ \Rightarrow\ x=\frac{mx_2+nx_1}{m+n}.\]
The vertical legs give \(y\) in the same way.

thm: Section formula
The point that divides the join of \(A(x_1,y_1)\) and \(B(x_2,y_2)\) in the ratio \(m:n\) is
\[\left(\frac{mx_2+nx_1}{m+n},\ \frac{my_2+ny_1}{m+n}\right)\ \text{internally},\qquad \left(\frac{mx_2-nx_1}{m-n},\ \frac{my_2-ny_1}{m-n}\right)\ \text{externally}.\]
The midpoint is \(\left(\frac{x_1+x_2}{2},\frac{y_1+y_2}{2}\right)\).
end

Notice that \(m\), the part next to \(A\), multiplies the coordinates of \(B\). If the ratio is not known, take it as \(k:1\). There is then only one unknown. A negative value of \(k\) means that the division is external.

ex: Points of trisection
Find the points that divide the join of \(A(2,1)\) and \(B(5,-8)\) into three equal parts.
sol:
The first point \(P\) divides \(AB\) in the ratio \(1:2\):
\(P=\left(\frac{1\cdot5+2\cdot2}{3},\frac{1\cdot(-8)+2\cdot1}{3}\right)=(3,-2)\).
The second point \(Q\) is the midpoint of \(PB\): \(Q=\left(\frac{3+5}{2},\frac{-2-8}{2}\right)=(4,-5)\).
end

## The ratio in which a line cuts a segment
Let the line \(L\equiv ax+by+c=0\) cut the join of \(A(x_1,y_1)\) and \(B(x_2,y_2)\) in the ratio \(k:1\). The point of division is \(\left(\frac{kx_2+x_1}{k+1},\frac{ky_2+y_1}{k+1}\right)\). It lies on the line, so
\[a(kx_2+x_1)+b(ky_2+y_1)+c(k+1)=0\ \Rightarrow\ k\,(ax_2+by_2+c)+(ax_1+by_1+c)=0.\]

thm: Ratio of division by a line
Write \(L_1=ax_1+by_1+c\) and \(L_2=ax_2+by_2+c\). The line divides \(AB\) in the ratio \(-L_1:L_2\).
- If \(L_1\) and \(L_2\) have opposite signs, the division is internal.
- If they have the same sign, the division is external.
end

ex: A line cutting a segment
In what ratio does the line \(2x+y-4=0\) divide the join of \(A(2,-2)\) and \(B(3,7)\)?
sol:
\(L_1=4-2-4=-2\) and \(L_2=6+7-4=9\).
The ratio is \(-L_1:L_2=2:9\). It is positive, so the division is internal.
end

## The fourth vertex of a parallelogram
The diagonals of a parallelogram \(ABCD\) bisect each other. So the midpoint of \(AC\) is the midpoint of \(BD\), which gives \(A+C=B+D\) for both coordinates:
\[D=A+C-B.\]

ex: Fourth vertex
Three vertices of a parallelogram \(ABCD\) are \(A(1,2)\), \(B(4,3)\) and \(C(6,7)\). Find \(D\).
sol:
\(D=(1+6-4,\ 2+7-3)=(3,6)\).
end

note: Is the order of the vertices given?
If a question only says that three points are vertices of a parallelogram, the fourth vertex can be opposite to any one of them. There are **three** answers: \(A+C-B\), \(A+B-C\) and \(B+C-A\).
end

## The area of a triangle
First take a triangle with one vertex at the origin. Let the others be \(P(X_1,Y_1)\) and \(Q(X_2,Y_2)\), with \(OP=r_1\), \(OQ=r_2\), and let these sides make angles \(\alpha\) and \(\beta\) with the \(x\)-axis. Then
\[\text{area}=\tfrac12r_1r_2|\sin(\beta-\alpha)|=\tfrac12|r_1\cos\alpha\cdot r_2\sin\beta-r_1\sin\alpha\cdot r_2\cos\beta|=\tfrac12|X_1Y_2-X_2Y_1|.\]

fig: l2c | One vertex is at the origin, so the area is \(\frac12|X_1Y_2-X_2Y_1|\).

For any triangle, subtract the coordinates of one vertex from the other two. This moves the triangle without changing its size. Putting \(X_1=x_2-x_1\) and so on gives the usual formula.

thm: Area of a triangle
\[\Delta=\frac12\left|x_1(y_2-y_3)+x_2(y_3-y_1)+x_3(y_1-y_2)\right|.\]
end

ex: Subtract first, then multiply
Find the area of the triangle with vertices \((2,3)\), \((-1,0)\) and \((2,-4)\).
sol:
Subtract \((2,3)\) from the other two points: \((-3,-3)\) and \((0,-7)\).
\(\Delta=\frac12|(-3)(-7)-(0)(-3)|=\frac{21}{2}\) square units.
end

For a polygon, take the vertices in order around the figure and add \(x_iy_{i+1}-x_{i+1}y_i\) for every side, coming back to the first vertex at the end. Half of the modulus of the sum is the area.

ex: Area of a quadrilateral
Find the area of the quadrilateral with vertices \((1,1)\), \((5,2)\), \((4,6)\), \((0,3)\), in order.
sol:
\((1\cdot2-5\cdot1)+(5\cdot6-4\cdot2)+(4\cdot3-0\cdot6)+(0\cdot1-1\cdot3)=-3+22+12-3=28\).
The area is \(\frac12\times28=14\) square units.
end

## Three points in one line
Three points are **collinear** exactly when the triangle they form has no area. In practice it is quicker to compare two slopes: \(A,B,C\) are collinear when the slope of \(AB\) equals the slope of \(BC\).

ex: Collinear points
Find \(k\) if \((k,2)\), \((3,4)\) and \((5,8)\) are collinear.
sol:
The slope of the join of \((3,4)\) and \((5,8)\) is \(\frac{4}{2}=2\).
So \(\frac{4-2}{3-k}=2\), which gives \(3-k=1\) and \(k=2\).
end

## Ratios of areas
Two triangles with the same height have areas in the ratio of their bases. This one fact answers many questions without coordinates. If \(D\) is on \(BC\), then
\[\frac{\text{area }ABD}{\text{area }ADC}=\frac{BD}{DC}.\]

fig: l2d | Triangles \(ABD\) and \(ADC\) have the same height from \(A\), so their areas are as \(BD:DC\).

ex: Using the same height twice
In triangle \(ABC\), \(D\) is on \(BC\) with \(BD:DC=2:3\), and \(E\) is the midpoint of \(AD\). What part of the area of \(ABC\) is the area of \(ABE\)?
sol:
Area \(ABD=\frac25\) of area \(ABC\), because the bases are \(BD\) and \(BC\).
\(E\) is the midpoint of \(AD\), so area \(ABE=\frac12\) of area \(ABD\).
So area \(ABE=\frac15\) of area \(ABC\).
end

The triangle formed by the midpoints of the sides has half the sides, so it has **one fourth** of the area.

ex: Midpoints of the sides
The midpoints of the sides of a triangle are \((1,2)\), \((3,4)\) and \((2,6)\). Find the area of the triangle.
sol:
Subtract \((1,2)\): the other two become \((2,2)\) and \((1,4)\).
The area of the small triangle is \(\frac12|2\cdot4-1\cdot2|=3\).
The area of the given triangle is \(4\times3=12\) square units.
end

sum:
- Distance: \(\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}\).
- Internal division in \(m:n\): \(\left(\frac{mx_2+nx_1}{m+n},\frac{my_2+ny_1}{m+n}\right)\). For external division change the sign of \(n\).
- The line \(L=0\) divides \(AB\) in the ratio \(-L_1:L_2\).
- Parallelogram \(ABCD\): \(A+C=B+D\).
- Area: subtract one vertex, then \(\frac12|X_1Y_2-X_2Y_1|\). Zero area means collinear points.
- Same height: areas are in the ratio of the bases.
end

pyq: JM20240408162 JM20220624295 JM20250129208

try:
Find the point on the \(x\)-axis that is equidistant from \((2,-5)\) and \((-2,9)\). || \((-7,0)\)
In what ratio does the \(y\)-axis divide the join of \((5,-6)\) and \((-1,-4)\)? || \(5:1\) internally
Find the point that divides the join of \((3,4)\) and \((6,-2)\) externally in the ratio \(2:1\). || \((9,-8)\)
The area of the triangle with vertices \((a,0)\), \((0,4)\) and \((2,2)\) is \(3\). Find \(a\). || \(a=1\) or \(a=7\)
Find the area of the quadrilateral with vertices \((-4,-2)\), \((-3,-5)\), \((3,-2)\), \((2,3)\), in order. || \(28\) square units
end

# 3 | Centres of a Triangle
> Find the centroid, incentre, circumcentre and orthocentre.
> See why each formula is true, so that you can rebuild it.
> Use the Euler line to get one centre from two others.
> Recognise the special triangles that give a centre at once.

## The centroid
A **median** joins a vertex to the midpoint of the opposite side. The three medians meet at one point, the **centroid** \(G\), and it divides every median in the ratio \(2:1\) from the vertex.

fig: l3a | The medians meet at \(G\), and \(AG:GD=2:1\).

Take \(D\), the midpoint of \(BC\). Then \(D=\left(\frac{x_2+x_3}{2},\frac{y_2+y_3}{2}\right)\). The point that divides \(AD\) in the ratio \(2:1\) has
\[x=\frac{2\cdot\frac{x_2+x_3}{2}+x_1}{3}=\frac{x_1+x_2+x_3}{3}.\]
This does not change if we exchange the vertices, so the same point lies on the other two medians as well.

thm: Centroid
\[G=\left(\frac{x_1+x_2+x_3}{3},\ \frac{y_1+y_2+y_3}{3}\right).\]
The triangles \(GAB\), \(GBC\), \(GCA\) have equal areas, each one third of the area of \(ABC\). The triangle formed by the midpoints of the sides has the same centroid.
end

ex: Third vertex from the centroid
Two vertices of a triangle are \((3,-5)\) and \((-7,4)\), and its centroid is \((2,-1)\). Find the third vertex.
sol:
The sum of the three \(x\)-coordinates is \(3\times2=6\), so \(x=6-3+7=10\).
The sum of the three \(y\)-coordinates is \(3\times(-1)=-3\), so \(y=-3+5-4=-2\).
The third vertex is \((10,-2)\).
end

## The incentre
The bisectors of the three angles meet at the **incentre** \(I\). It is at the same distance from all three sides, and so it is the centre of the circle that touches them from inside. Let \(a=BC\), \(b=CA\), \(c=AB\) be the lengths of the sides.

fig: l3b | The angle bisectors meet at \(I\), the centre of the inscribed circle.

The bisector of \(A\) meets \(BC\) at \(D\), and \(BD:DC=AB:AC=c:b\). So \(D=\frac{bB+cC}{b+c}\). In triangle \(ABD\), the line \(BI\) bisects the angle \(B\), so \(AI:ID=AB:BD\). Here \(BD=\frac{ac}{b+c}\), so \(AI:ID=(b+c):a\). The section formula then gives the incentre.

thm: Incentre
\[I=\left(\frac{ax_1+bx_2+cx_3}{a+b+c},\ \frac{ay_1+by_2+cy_3}{a+b+c}\right).\]
The coordinates of a vertex are multiplied by the length of the side **opposite** to it.
end

The point where the bisector of angle \(A\) meets the bisectors of the exterior angles at \(B\) and \(C\) is the **excentre** opposite to \(A\). Its formula is the same with \(-a\) in place of \(a\).

ex: Finding an incentre
Find the incentre of the triangle with vertices \(A(-36,7)\), \(B(20,7)\) and \(C(0,-8)\).
sol:
\(a=BC=\sqrt{20^2+15^2}=25\), \(b=CA=\sqrt{36^2+15^2}=39\), \(c=AB=56\).
\(x=\frac{25(-36)+39(20)+56(0)}{120}=\frac{-120}{120}=-1\).
\(y=\frac{25(7)+39(7)+56(-8)}{120}=\frac{0}{120}=0\).
The incentre is \((-1,0)\).
end

For a right triangle with the right angle at the origin and legs \(p,q\) along the positive axes, the inscribed circle touches both axes. So the incentre is \((r,r)\) with \(r=\frac{p+q-\sqrt{p^2+q^2}}{2}\).

## The circumcentre
The perpendicular bisectors of the sides meet at the **circumcentre** \(O\). It is at the same distance \(R\) from all three vertices. There is no short formula. Write \(OA^2=OB^2\) and \(OB^2=OC^2\). The square terms cancel, and two linear equations remain.

fig: l3c | The perpendicular bisectors of the sides meet at \(O\), and \(OA=OB=OC=R\).

ex: Finding a circumcentre
Find the circumcentre and circumradius of the triangle \(A(2,1)\), \(B(5,2)\), \(C(3,4)\).
sol:
Let \(O=(x,y)\).
\(OA^2=OB^2\): \(5-4x-2y=29-10x-4y\), so \(3x+y=12\).
\(OA^2=OC^2\): \(5-4x-2y=25-6x-8y\), so \(x+3y=10\).
Solving, \(x=\frac{13}{4}\) and \(y=\frac94\).
\(R^2=\left(\frac54\right)^2+\left(\frac54\right)^2=\frac{25}{8}\), so \(R=\frac{5}{2\sqrt2}\).
end

## The orthocentre
An **altitude** is the perpendicular from a vertex to the opposite side. The three altitudes meet at the **orthocentre** \(H\). Two altitudes are enough to find it.

fig: l3d | Two altitudes are enough to find the orthocentre \(H\).

ex: Finding an orthocentre
Find the orthocentre of the triangle \(A(0,0)\), \(B(5,0)\), \(C(2,3)\).
sol:
\(AB\) is along the \(x\)-axis, so the altitude from \(C\) is \(x=2\).
The slope of \(BC\) is \(\frac{3-0}{2-5}=-1\), so the altitude from \(A\) has slope 1 and is \(y=x\).
They meet at \(H=(2,2)\).
end

The four points \(A,B,C,H\) are equal partners. In triangle \(HBC\), the altitude from \(B\) is perpendicular to \(HC\), so it is the line \(BA\). In the same way the altitude from \(C\) is \(CA\). These meet at \(A\). So **\(A\) is the orthocentre of triangle \(HBC\)**. If two vertices and the orthocentre are given, the third vertex is the orthocentre of the triangle formed by the three given points.

ex: Third vertex from the orthocentre
Two vertices of a triangle are \(B(1,0)\) and \(C(5,2)\), and the orthocentre is \(H(3,2)\). Find the vertex \(A\).
sol:
\(AC\) is perpendicular to \(BH\). The slope of \(BH\) is 1, so \(AC\) is \(y-2=-(x-5)\), that is, \(x+y=7\).
\(AB\) is perpendicular to \(CH\). The line \(CH\) is horizontal, so \(AB\) is the vertical line \(x=1\).
So \(A=(1,6)\).
Check: the slope of \(AH\) is \(\frac{6-2}{1-3}=-2\) and the slope of \(BC\) is \(\frac12\). Their product is \(-1\).
end

## The Euler line
Put the origin at the circumcentre. Then \(A,B,C\) are at the same distance \(R\) from the origin. Consider the point \(S(x_1+x_2+x_3,\ y_1+y_2+y_3)\). The direction of \(AS\) is \((x_2+x_3,\ y_2+y_3)\) and the direction of \(BC\) is \((x_3-x_2,\ y_3-y_2)\). Multiply them:
\[(x_3+x_2)(x_3-x_2)+(y_3+y_2)(y_3-y_2)=(x_3^2+y_3^2)-(x_2^2+y_2^2)=R^2-R^2=0.\]
So \(AS\perp BC\), and in the same way \(BS\perp CA\). The point \(S\) is the orthocentre. Its coordinates are three times those of the centroid. Therefore \(O,G,H\) are in one line and \(OH=3\,OG\).

thm: Euler line
In every triangle that is not equilateral, the orthocentre \(H\), the centroid \(G\) and the circumcentre \(O\) lie on one line, and \(G\) divides \(HO\) in the ratio \(2:1\):
\[G=\frac{H+2O}{3}.\]
If the circumcentre is the origin, the orthocentre is \((x_1+x_2+x_3,\ y_1+y_2+y_3)\).
end

fig: l3e | \(G\) lies between \(H\) and \(O\), and \(HG=2\,GO\).

ex: Centroid from two other centres
The orthocentre of a triangle is \((-2,5)\) and its circumcentre is \((4,-1)\). Find the centroid.
sol:
\(G=\left(\frac{-2+2\cdot4}{3},\frac{5+2(-1)}{3}\right)=(2,1)\).
end

ex: Vertices at equal distances from the origin
Find the orthocentre of the triangle with vertices \((3,4)\), \((-4,3)\) and \((0,-5)\).
sol:
Each vertex is at distance 5 from the origin, so the origin is the circumcentre.
The orthocentre is the sum of the vertices: \((3-4+0,\ 4+3-5)=(-1,2)\).
end

## Special triangles
Look for a special triangle before you start a calculation.

- **Right triangle**: the orthocentre is the vertex of the right angle, and the circumcentre is the midpoint of the hypotenuse. So test the slopes of the sides first.
- **Isosceles triangle**: all four centres lie on the axis of symmetry.
- **Equilateral triangle**: all four centres are the same point. If this point is at a distance \(d\) from a side, then the inradius is \(d\), the circumradius is \(2d\) and the height is \(3d\).

ex: Equilateral triangle from its centre
The centroid of an equilateral triangle is \((1,1)\) and one side is along \(3x+4y+3=0\). Find its area.
sol:
The distance of \((1,1)\) from the side is \(\frac{|3+4+3|}{5}=2\). So the inradius is 2 and the height is 6.
If the side is \(s\), then \(\frac{\sqrt3}{2}s=6\), so \(s=4\sqrt3\).
The area is \(\frac12\times4\sqrt3\times6=12\sqrt3\) square units.
end

note: Which centre is always inside?
The centroid and the incentre are always inside the triangle. In an obtuse triangle, the circumcentre and the orthocentre are both outside it.
end

sum:
- Centroid: the average of the vertices. It divides each median in the ratio \(2:1\).
- Incentre: \(\frac{aA+bB+cC}{a+b+c}\), each vertex with the opposite side.
- Circumcentre: solve \(OA^2=OB^2=OC^2\).
- Orthocentre: the meeting point of two altitudes. If \(H\) is the orthocentre of \(ABC\), then \(A\) is the orthocentre of \(HBC\).
- Euler line: \(G=\frac{H+2O}{3}\).
- Right triangle: \(H\) is the right-angled vertex and \(O\) is the midpoint of the hypotenuse.
end

pyq: JM20250404118 JM20250407220 JM20260404112

try:
Find the incentre of the triangle with vertices \((0,0)\), \((5,0)\) and \((0,12)\). || \((2,2)\)
Find the circumcentre of the triangle with vertices \((1,1)\), \((7,1)\) and \((1,9)\). || \((4,5)\)
Find the orthocentre of the triangle with vertices \((0,0)\), \((4,0)\) and \((1,3)\). || \((1,1)\)
The centroid of a triangle is \((1,2)\) and its circumcentre is \((0,1)\). Find its orthocentre. || \((3,4)\)
The midpoints of the sides of a triangle are \((2,1)\), \((3,5)\) and \((4,0)\). Find its centroid. || \((3,2)\)
end

# 4 | Locus of a Point
> Turn a condition on a moving point into an equation.
> Remove a parameter to find a locus.
> Handle rods, variable lines and moving vertices.
> Shift the origin to make an equation simpler.

## What a locus is
A point that moves under a condition does not go everywhere. It stays on some path.

def: Locus
The **locus** of a point is the set of all positions that the point can take when it satisfies a given condition. Its equation is satisfied by every point of the path and by no other point.
end

The method is always the same:

1. Call the moving point \(P(h,k)\).
2. Write the given condition in terms of \(h\) and \(k\).
3. Remove every other unknown.
4. Replace \(h\) by \(x\) and \(k\) by \(y\).

We use \((h,k)\) and not \((x,y)\) at the start because \(x\) and \(y\) may already appear in the equations of given lines.

ex: Equal distances from two points
Find the locus of a point that is equidistant from \(A(1,3)\) and \(B(5,1)\).
sol:
Let the point be \(P(h,k)\). The condition is \(PA^2=PB^2\):
\((h-1)^2+(k-3)^2=(h-5)^2+(k-1)^2\).
Simplify: \(-2h-6k+10=-10h-2k+26\), so \(8h-4k=16\) and \(2h-k=4\).
The locus is \(2x-y-4=0\).
end

This line is the **perpendicular bisector** of \(AB\).

fig: l4a | Every point \(P\) of the perpendicular bisector satisfies \(PA=PB\).

## Conditions on distances
If the ratio \(PA:PB\) is a constant different from 1, the square terms do not cancel, and the locus is a circle.

ex: A fixed ratio of distances
\(A\) is \((-3,0)\) and \(B\) is \((3,0)\). Find the locus of \(P\) if \(PA=2\,PB\).
sol:
\((h+3)^2+k^2=4\left[(h-3)^2+k^2\right]\).
Simplify: \(3h^2+3k^2-30h+27=0\), so \(h^2+k^2-10h+9=0\).
The locus is \(x^2+y^2-10x+9=0\), the circle with centre \((5,0)\) and radius 4.
end

fig: l4b | The point \(P\) with \(PA=2\,PB\) moves on a circle. It cuts the line \(AB\) at \((1,0)\) and \((9,0)\).

If \(\angle APB=90^\circ\), then \(P\) moves on the circle with \(AB\) as diameter, without the points \(A\) and \(B\).

## A triangle with a fixed area
Let \(A\) and \(B\) be fixed, and let the area of \(PAB\) stay the same. The base \(AB\) is fixed, so the height is fixed too. The point \(P\) stays at a constant distance from the line \(AB\). The locus is a **pair of lines parallel to \(AB\)**, one on each side.

ex: Fixed area
\(A\) is \((1,1)\) and \(B\) is \((4,5)\). Find the locus of \(P\) if the area of triangle \(PAB\) is 10.
sol:
\(\frac12|(4-1)(k-1)-(h-1)(5-1)|=10\), so \(|3k-4h+1|=20\).
So \(4h-3k-1=20\) or \(4h-3k-1=-20\).
The locus is the pair of lines \(4x-3y=21\) and \(4x-3y=-19\).
end

## A point that depends on another moving point
Often \(P\) is tied to a second moving point \(Q\). Write the coordinates of \(Q\) in terms of \(h,k\), and put them in the equation that \(Q\) satisfies.

ex: Centroid with one moving vertex
\(A\) is \((2,3)\) and \(B\) is \((-4,1)\). The vertex \(C\) moves on the line \(x+2y=5\). Find the locus of the centroid of \(ABC\).
sol:
Let the centroid be \((h,k)\) and \(C=(x_3,y_3)\).
\(3h=2-4+x_3\) and \(3k=3+1+y_3\), so \(C=(3h+2,\ 3k-4)\).
\(C\) is on \(x+2y=5\): \((3h+2)+2(3k-4)=5\), so \(3h+6k=11\).
The locus is \(3x+6y=11\), a line parallel to the path of \(C\).
end

## Rods and ladders
A rod \(AB\) of fixed length slides with \(A\) on the \(x\)-axis and \(B\) on the \(y\)-axis. Take \(A(a,0)\) and \(B(0,b)\). There are two unknowns, \(a\) and \(b\), tied by \(a^2+b^2=(\text{length})^2\).

fig: l4c | The midpoint \(M\) of a sliding rod stays at a distance of half the rod from \(O\).

If \(M(h,k)\) is the midpoint, then \(a=2h\) and \(b=2k\). For a rod of length \(\ell\), \(4h^2+4k^2=\ell^2\). So the midpoint moves on the circle \(x^2+y^2=\frac{\ell^2}{4}\).

ex: Another point of the rod
A rod \(AB\) of length 6 slides with \(A\) on the \(x\)-axis and \(B\) on the \(y\)-axis. Find the locus of the point \(P\) that divides \(AB\) in the ratio \(1:2\).
sol:
Take \(A(a,0)\) and \(B(0,b)\) with \(a^2+b^2=36\).
\(P=\left(\frac{2a}{3},\frac b3\right)=(h,k)\), so \(a=\frac{3h}{2}\) and \(b=3k\).
\(\frac{9h^2}{4}+9k^2=36\), so \(h^2+4k^2=16\).
The locus is \(x^2+4y^2=16\).
end

## A variable line through a fixed point
Let a variable line through a fixed point meet the axes at \(A(a,0)\) and \(B(0,b)\). Its equation is \(\frac xa+\frac yb=1\). The fixed point gives one relation between \(a\) and \(b\). Write \(a\) and \(b\) in terms of \(h,k\) and use that relation.

fig: l4d | \(A\) and \(B\) move as the line turns about \(F\). \(P\) is the fourth vertex of the rectangle \(OAPB\).

ex: Fourth vertex of a rectangle
A variable line through \((2,3)\) meets the axes at \(A\) and \(B\). Find the locus of the point \(P\) for which \(OAPB\) is a rectangle.
sol:
If \(A=(a,0)\) and \(B=(0,b)\), then \(P=(a,b)=(h,k)\).
The line \(\frac xa+\frac yb=1\) passes through \((2,3)\), so \(\frac2h+\frac3k=1\).
Multiply by \(hk\): \(2k+3h=hk\).
The locus is \(3x+2y=xy\).
end

## Removing an angle
If the unknown is an angle, use \(\sin^2\theta+\cos^2\theta=1\). Solve for \(\sin\theta\) and \(\cos\theta\), or square and add.

ex: Square and add
Find the locus of the point of intersection of \(x\cos\theta+y\sin\theta=3\) and \(x\sin\theta-y\cos\theta=4\) as \(\theta\) changes.
sol:
The point \((h,k)\) satisfies both equations. Square them and add:
\(h^2(\cos^2\theta+\sin^2\theta)+k^2(\sin^2\theta+\cos^2\theta)=9+16\). The product terms cancel.
The locus is \(x^2+y^2=25\).
end

note: Does the point take every position?
The algebra gives a curve, but the point may cover only a part of it. If \(h=\sin^2\theta\) and \(k=\cos^2\theta\), then \(h+k=1\), but the locus is only the segment from \((1,0)\) to \((0,1)\). Always check the range of the parameter.
end

## Shifting the origin
Sometimes a new origin makes an equation much simpler. Move the origin to \((\alpha,\beta)\) and keep the axes parallel to the old ones. If a point has old coordinates \((x,y)\) and new coordinates \((X,Y)\), then
\[x=X+\alpha,\qquad y=Y+\beta.\]
Distances, angles, areas and slopes do not change.

ex: A better origin
What does \(x^2+y^2-2x+4y=0\) become when the origin is moved to \((1,-2)\)?
sol:
Put \(x=X+1\) and \(y=Y-2\):
\((X+1)^2+(Y-2)^2-2(X+1)+4(Y-2)=0\).
Simplify: \(X^2+Y^2-5=0\).
The new equation is \(X^2+Y^2=5\). The linear terms are gone.
end

sum:
- Take the moving point as \((h,k)\), write the condition, remove the other unknowns, then write \(x,y\).
- \(PA=PB\): the perpendicular bisector. \(PA:PB\) constant and not 1: a circle.
- Fixed area on a fixed base: two lines parallel to the base.
- Rod or variable line: use \(\frac xa+\frac yb=1\) and express \(a,b\) in terms of \(h,k\).
- Angle as parameter: use \(\sin^2\theta+\cos^2\theta=1\).
- Check whether the point covers the whole curve.
end

pyq: JM20250123216 JM20260408210 IIT200904122Q23

try:
Find the locus of a point whose distance from the \(x\)-axis is twice its distance from the \(y\)-axis. || \(y=\pm2x\)
\(A\) is \((2,0)\) and \(B\) is \((-2,0)\). Find the locus of \(P\) if \(PA^2+PB^2=26\). || \(x^2+y^2=9\)
\(Q\) moves on the line \(3x-y=6\). Find the locus of the midpoint of \(OQ\), where \(O\) is the origin. || \(3x-y=3\)
Find the locus of the point \((1+2\cos\theta,\ 3+2\sin\theta)\). || \((x-1)^2+(y-3)^2=4\)
The line \(\frac xa+\frac yb=1\) moves so that \(\frac1a+\frac1b=\frac12\). Find the locus of the midpoint of the part between the axes. || \(x+y=xy\)
end

# 5 | Angle Between Lines
> Find the slope of a line and the angle between two lines.
> Write the lines through a point that make a given angle with a line.
> Find angles of a triangle and lines equally inclined to two lines.
> Work with a pair of lines given by one equation.

## The slope of a line
The **inclination** of a line is the angle \(\theta\) that it makes with the positive direction of the \(x\)-axis, measured anticlockwise, with \(0^\circ\le\theta<180^\circ\).

def: Slope
If \(\theta\neq90^\circ\), the number \(m=\tan\theta\) is the **slope** (or gradient) of the line. The slope of a vertical line is not defined.
end

If the line passes through \((x_1,y_1)\) and \((x_2,y_2)\), the right triangle on this segment gives
\[m=\frac{y_2-y_1}{x_2-x_1}.\]

fig: l5a | The slope is the rise \(y_2-y_1\) divided by the run \(x_2-x_1\).

A positive slope means that the line rises to the right. A negative slope means that it falls to the right. For \(ax+by+c=0\) with \(b\neq0\), the slope is \(-\frac ab\).

## The angle between two lines
Let two lines have slopes \(m_1=\tan\theta_1\) and \(m_2=\tan\theta_2\). An angle between them is \(\varphi=\theta_1-\theta_2\).

fig: l5b | The exterior angle of the triangle gives \(\theta_1=\theta_2+\varphi\).

So \(\tan\varphi=\tan(\theta_1-\theta_2)=\frac{m_1-m_2}{1+m_1m_2}\). Two lines form two angles, \(\varphi\) and \(180^\circ-\varphi\), and their tangents differ only in sign. The modulus picks the acute one.

thm: Angle between two lines
If \(\varphi\) is the acute angle between lines of slopes \(m_1\) and \(m_2\), then
\[\tan\varphi=\left|\frac{m_1-m_2}{1+m_1m_2}\right|.\]
- The lines are parallel when \(m_1=m_2\).
- The lines are perpendicular when \(m_1m_2=-1\), because then the denominator is zero.
end

ex: A direct use
Find the acute angle between \(2x-y+3=0\) and \(x-3y+1=0\).
sol:
\(m_1=2\) and \(m_2=\frac13\).
\(\tan\varphi=\left|\frac{2-\frac13}{1+\frac23}\right|=1\), so \(\varphi=45^\circ\).
end

## Lines through a point at a given angle
Through a given point, two lines make an angle \(\alpha\) with a given line of slope \(m_1\). Their slopes come from the two signs in
\[\frac{m-m_1}{1+mm_1}=\pm\tan\alpha\ \Rightarrow\ m=\frac{m_1\pm\tan\alpha}{1\mp m_1\tan\alpha}.\]

fig: l5c | Two lines through \(P\) make the angle \(\alpha\) with the given line.

ex: Two lines at \(45^\circ\)
Find the lines through \((2,3)\) that make an angle of \(45^\circ\) with \(x-2y+4=0\).
sol:
\(m_1=\frac12\) and \(\tan45^\circ=1\).
\(m=\frac{\frac12+1}{1-\frac12}=3\) or \(m=\frac{\frac12-1}{1+\frac12}=-\frac13\).
The lines are \(y-3=3(x-2)\) and \(y-3=-\frac13(x-2)\), that is, \(3x-y-3=0\) and \(x+3y-11=0\).
end

note: Do not lose the vertical line
If the denominator \(1\mp m_1\tan\alpha\) is zero, the line is vertical. When you get only one slope from this formula, the second line is \(x=\text{constant}\).
end

ex: One of the lines is vertical
Find the lines through \((1,2)\) that make an angle of \(30^\circ\) with \(y=\sqrt3x\).
sol:
The given line has the inclination \(60^\circ\). So the required lines have inclinations \(60^\circ+30^\circ=90^\circ\) and \(60^\circ-30^\circ=30^\circ\).
The first is the vertical line \(x=1\).
The second is \(y-2=\frac{1}{\sqrt3}(x-1)\), that is, \(x-\sqrt3y+2\sqrt3-1=0\).
end

If the inclination is a known angle, add and subtract angles as above. It is faster than the formula.

## An angle of a triangle
To find angle \(A\) of a triangle, use the slopes of \(AB\) and \(AC\). The formula with the modulus gives the acute angle between the lines. If the triangle may be obtuse at \(A\), check the sign of \((x_2-x_1)(x_3-x_1)+(y_2-y_1)(y_3-y_1)\). It is positive for an acute angle at \(A\), zero for a right angle and negative for an obtuse angle.

ex: Angle of a triangle
Find angle \(A\) of the triangle \(A(1,1)\), \(B(4,2)\), \(C(3,5)\).
sol:
The slope of \(AB\) is \(\frac13\) and the slope of \(AC\) is 2.
\(\tan A=\frac{2-\frac13}{1+\frac23}=1\).
\((4-1)(3-1)+(2-1)(5-1)=10>0\), so the angle is acute.
\(A=45^\circ\).
end

## Lines equally inclined to two lines
In an isosceles triangle, the base makes equal angles with the two equal sides. Let the sides have slopes \(m_1,m_2\) and the base slope \(m\). The base turns from one side in the opposite sense to the other, so
\[\frac{m-m_1}{1+mm_1}=-\frac{m-m_2}{1+mm_2}.\]
This is a quadratic in \(m\). Its roots are the slopes of two perpendicular directions, parallel to the two angle bisectors.

ex: Third side of an isosceles triangle
The equal sides of an isosceles triangle are along \(7x-y+3=0\) and \(x+y-3=0\). The third side passes through \((1,-10)\). Find its equation.
sol:
\(m_1=7\) and \(m_2=-1\), so \(\frac{m-7}{1+7m}=-\frac{m+1}{1-m}\).
Cross multiply: \((m-7)(1-m)=-(m+1)(1+7m)\), which gives \(3m^2+8m-3=0\).
So \(m=\frac13\) or \(m=-3\).
The third side is \(x-3y-31=0\) or \(3x+y+7=0\).
end

## A pair of lines through the origin
Multiply the equations \(y-m_1x=0\) and \(y-m_2x=0\). One equation of the second degree now stands for both lines. The general form is
\[ax^2+2hxy+by^2=0.\]
All its terms have degree 2, so it is called **homogeneous**. Divide by \(x^2\) and put \(m=\frac yx\): \(bm^2+2hm+a=0\). The slopes of the lines are the roots of this quadratic, so
\[m_1+m_2=-\frac{2h}{b},\qquad m_1m_2=\frac ab.\]
Then \((m_1-m_2)^2=\frac{4h^2-4ab}{b^2}\). Put this in the angle formula.

thm: Pair of lines through the origin
For \(ax^2+2hxy+by^2=0\):
- the lines are real and different if \(h^2>ab\), and they coincide if \(h^2=ab\);
- the acute angle between them is given by \(\tan\varphi=\left|\frac{2\sqrt{h^2-ab}}{a+b}\right|\);
- they are perpendicular if \(a+b=0\);
- their angle bisectors are \(\frac{x^2-y^2}{a-b}=\frac{xy}{h}\).
end

The equation of the bisectors comes from a double angle. If a bisector has the inclination \(\theta\) and the lines have inclinations \(\theta_1,\theta_2\), then \(2\theta=\theta_1+\theta_2\), or it differs from this by \(180^\circ\). So
\[\tan2\theta=\tan(\theta_1+\theta_2)=\frac{m_1+m_2}{1-m_1m_2}=\frac{-2h/b}{1-a/b}=\frac{2h}{a-b}.\]
A point \((x,y)\) of the bisector has \(\tan\theta=\frac yx\), so \(\tan2\theta=\frac{2xy}{x^2-y^2}\). Equating the two gives the result.

fig: l5d | The lines \(x^2-5xy+6y^2=0\) and their two bisectors (dashed), which are perpendicular.

ex: Angle and bisectors
For the pair \(x^2-5xy+6y^2=0\), find the lines, the acute angle between them, and the equation of the bisectors.
sol:
\((x-2y)(x-3y)=0\), so the lines are \(x=2y\) and \(x=3y\).
Here \(a=1,\ h=-\frac52,\ b=6\). \(\tan\varphi=\frac{2\sqrt{\frac{25}{4}-6}}{7}=\frac17\).
Bisectors: \(\frac{x^2-y^2}{1-6}=\frac{xy}{-5/2}\), so \(x^2-y^2=2xy\), that is, \(x^2-2xy-y^2=0\).
end

## The general equation of a pair of lines
The product of any two linear equations has the form \(ax^2+2hxy+by^2+2gx+2fy+c=0\). The opposite is not true: such an equation may also be a circle or another curve.

thm: Condition for a pair of lines
\(ax^2+2hxy+by^2+2gx+2fy+c=0\) represents a pair of lines (real or imaginary) exactly when
\[abc+2fgh-af^2-bg^2-ch^2=0.\]
The terms of degree 2 give the two directions. So the angle between the lines is the same as for \(ax^2+2hxy+by^2=0\).
end

ex: Finding a constant
Find \(k\) if \(2x^2+5xy+3y^2+5x+7y+k=0\) represents a pair of lines. Find the lines.
sol:
The part of degree 2 is \((2x+3y)(x+y)\). So let the lines be \(2x+3y+p=0\) and \(x+y+q=0\).
Compare the coefficients of \(x\) and \(y\): \(p+2q=5\) and \(p+3q=7\). So \(q=2,\ p=1\).
\(k=pq=2\). The lines are \(2x+3y+1=0\) and \(x+y+2=0\).
end

## Joining the origin to the points where a line cuts a curve
Let the line \(\ell x+my=1\) cut a curve of the second degree at \(A\) and \(B\). We want the pair of lines \(OA,OB\). Its equation must be homogeneous. Since \(\ell x+my=1\) at \(A\) and at \(B\), multiply every term of degree 1 by \((\ell x+my)\) and every constant by \((\ell x+my)^2\). The new equation is homogeneous and is still true at \(A\) and \(B\). So it is the pair \(OA,OB\). This is called **homogenisation**.

ex: A chord that subtends a right angle
The line \(x+y=k\) cuts the circle \(x^2+y^2=4\) at \(A\) and \(B\), and \(\angle AOB=90^\circ\). Find \(k\).
sol:
Write the line as \(\frac{x+y}{k}=1\).
The pair \(OA,OB\) is \(x^2+y^2-4\left(\frac{x+y}{k}\right)^2=0\).
For perpendicular lines the sum of the coefficients of \(x^2\) and \(y^2\) is zero: \(2-\frac{8}{k^2}=0\).
So \(k^2=4\) and \(k=\pm2\).
end

sum:
- Slope: \(m=\tan\theta=\frac{y_2-y_1}{x_2-x_1}\). For \(ax+by+c=0\) it is \(-\frac ab\).
- Acute angle: \(\tan\varphi=\left|\frac{m_1-m_2}{1+m_1m_2}\right|\).
- Lines at the angle \(\alpha\) to a given line: two slopes, one of which may be infinite.
- \(ax^2+2hxy+by^2=0\): sum of slopes \(-\frac{2h}{b}\), product \(\frac ab\), perpendicular if \(a+b=0\).
- Bisectors of this pair: \(\frac{x^2-y^2}{a-b}=\frac{xy}{h}\).
end

pyq: IIT201104101Q53 JM202302011109 JM20240404224

try:
Find the acute angle between \(\sqrt3x-y=2\) and \(x-\sqrt3y=5\). || \(30^\circ\)
Find the lines through the origin that make \(45^\circ\) with \(3x-y+1=0\). || \(2x+y=0\) and \(x-2y=0\)
For what value of \(k\) are the lines \(kx^2+7xy-3y^2=0\) perpendicular? || \(k=3\)
Find the acute angle between the lines \(x^2-4xy+y^2=0\). || \(60^\circ\)
Find the angle \(B\) of the triangle \(A(2,1)\), \(B(1,0)\), \(C(1,4)\). || \(45^\circ\)
end

# 6 | Parallel and Perpendicular Lines
> Write lines parallel or perpendicular to a given line at sight.
> Find perpendicular bisectors and altitudes.
> Complete parallelograms, rhombuses and squares.
> Find the area between two pairs of parallel lines.

## Two conditions
Parallel lines have the same inclination, so they have the same slope. If two lines are perpendicular, their inclinations differ by \(90^\circ\), and \(\tan(\theta+90^\circ)=-\frac{1}{\tan\theta}\).

fig: l6a | Parallel lines have equal slopes. The slopes of perpendicular lines have the product \(-1\).

thm: Parallel and perpendicular lines
For lines with slopes \(m_1,m_2\): parallel when \(m_1=m_2\), perpendicular when \(m_1m_2=-1\).
For \(a_1x+b_1y+c_1=0\) and \(a_2x+b_2y+c_2=0\):
- parallel when \(\frac{a_1}{a_2}=\frac{b_1}{b_2}\neq\frac{c_1}{c_2}\);
- the same line when \(\frac{a_1}{a_2}=\frac{b_1}{b_2}=\frac{c_1}{c_2}\);
- perpendicular when \(a_1a_2+b_1b_2=0\).
end

The last form is safer than \(m_1m_2=-1\), because it is also true for horizontal and vertical lines.

It follows that every line parallel to \(ax+by+c=0\) is \(ax+by+k=0\), and every line perpendicular to it is \(bx-ay+k=0\). Exchange the coefficients and change one sign. The given point then fixes \(k\).

ex: Two lines through a point
Find the lines through \((3,-2)\) parallel and perpendicular to \(4x-3y+5=0\).
sol:
Parallel: \(4x-3y+k=0\). Put the point: \(12+6+k=0\), so \(k=-18\). The line is \(4x-3y-18=0\).
Perpendicular: \(3x+4y+k=0\). Put the point: \(9-8+k=0\), so \(k=-1\). The line is \(3x+4y-1=0\).
end

ex: Unknown coordinate
The line joining \((2,k)\) and \((5,3)\) is perpendicular to \(3x+y=7\). Find \(k\).
sol:
The slope of \(3x+y=7\) is \(-3\), so the other slope is \(\frac13\).
\(\frac{3-k}{5-2}=\frac13\), so \(k=2\).
end

## The perpendicular bisector
The perpendicular bisector of \(AB\) passes through the midpoint of \(AB\) and is perpendicular to it. It is the line of all points equidistant from \(A\) and \(B\).

ex: Perpendicular bisector
Find the perpendicular bisector of the join of \((1,2)\) and \((5,-6)\).
sol:
The midpoint is \((3,-2)\). The slope of the segment is \(\frac{-8}{4}=-2\), so the bisector has slope \(\frac12\).
\(y+2=\frac12(x-3)\), that is, \(x-2y-7=0\).
end

## Parallelograms
Opposite sides of a parallelogram are parallel, and the diagonals bisect each other. So if two sides and the centre are known, everything is known: each vertex goes to the opposite vertex through the centre.

fig: l6b | The centre \(M\) is the midpoint of both diagonals.

ex: Two sides and the centre
Two sides of a parallelogram are along \(x-y+1=0\) and \(x+2y-5=0\), and its diagonals meet at \((4,3)\). Find the other two sides.
sol:
The two sides meet at \(A(1,2)\). The opposite vertex is \(C=(2\cdot4-1,\ 2\cdot3-2)=(7,4)\).
The other sides pass through \(C\) and are parallel to the given sides.
\(x-y+k=0\): \(7-4+k=0\), so \(x-y-3=0\).
\(x+2y+k=0\): \(7+8+k=0\), so \(x+2y-15=0\).
end

Now find the area of a parallelogram from its sides. Let \(p_1,p_2\) be the distances between the pairs of opposite sides and \(\varphi\) the angle between adjacent sides. One side is \(\frac{p_1}{\sin\varphi}\), so the area is \(\frac{p_1p_2}{\sin\varphi}\). Put in the values of \(p_1,p_2\) and \(\sin\varphi\).

thm: Area of a parallelogram from its sides
The parallelogram with sides \(a_1x+b_1y+c_1=0\), \(a_1x+b_1y+d_1=0\), \(a_2x+b_2y+c_2=0\), \(a_2x+b_2y+d_2=0\) has the area
\[\left|\frac{(c_1-d_1)(c_2-d_2)}{a_1b_2-a_2b_1}\right|.\]
It is a rhombus when the two distances are equal, \(p_1=p_2\).
end

ex: Area from four sides
Find the area of the parallelogram of the last example.
sol:
The sides are \(x-y+1=0,\ x-y-3=0\) and \(x+2y-5=0,\ x+2y-15=0\).
Area \(=\left|\frac{(1+3)(-5+15)}{1\cdot2-1\cdot(-1)}\right|=\frac{40}{3}\) square units.
end

A line through the centre of a parallelogram (also of a rectangle, rhombus or square) divides it into two parts of **equal area**. So a line that halves the area must pass through the centre.

ex: Halving a rectangle
A line of slope 2 divides the rectangle formed by \(x=0\), \(x=4\), \(y=0\), \(y=2\) into two equal parts. Find the line.
sol:
The centre of the rectangle is \((2,1)\).
The line is \(y-1=2(x-2)\), that is, \(2x-y-3=0\).
end

## Rhombus and square
In a rhombus the diagonals are perpendicular bisectors of each other. In a square they are also equal.

A useful tool for squares is a turn through \(90^\circ\). If the segment from \(A\) to \(B\) moves \(p\) to the right and \(q\) up, then the segment turned through \(90^\circ\) anticlockwise moves \(-q\) to the right and \(p\) up. In short, \((p,q)\to(-q,p)\). A clockwise turn gives \((q,-p)\).

fig: l6c | Turning \((p,q)\) through \(90^\circ\) gives \((-q,p)\), so the next side of the square is known.

ex: Square on a given side
\(A(1,1)\) and \(B(4,2)\) are adjacent vertices of a square \(ABCD\). Find \(C\) and \(D\).
sol:
\(AB\) moves by \((3,1)\). A turn through \(90^\circ\) gives \((-1,3)\) or \((1,-3)\).
First square: \(D=(1-1,1+3)=(0,4)\) and \(C=(4-1,2+3)=(3,5)\).
Second square: \(D=(1+1,1-3)=(2,-2)\) and \(C=(4+1,2-3)=(5,-1)\).
There is one square on each side of \(AB\).
end

ex: Square on a given diagonal
\(A(1,2)\) and \(C(5,8)\) are opposite vertices of a square. Find the other two vertices.
sol:
The centre is \((3,5)\). From the centre to \(C\) the move is \((2,3)\).
Turn it through \(90^\circ\): \((-3,2)\) and \((3,-2)\).
The other vertices are \((3-3,5+2)=(0,7)\) and \((3+3,5-2)=(6,3)\).
end

## Regions bounded by moduli
The equation \(|x|+|y|=a\) (with \(a>0\)) is one line in each quadrant: \(x+y=a\) in the first, \(-x+y=a\) in the second, and so on. Together they form a square with diagonals \(2a\), so its area is \(\frac12(2a)(2a)=2a^2\).

fig: l6d | \(|x|+|y|\le a\) is a square with vertices \((\pm a,0)\) and \((0,\pm a)\).

ex: A square that is not at the origin
Find the area of the region \(|x-1|+|y+2|\le3\).
sol:
This is the square \(|X|+|Y|\le3\) with its centre moved to \((1,-2)\). A shift does not change the area.
Area \(=2\cdot3^2=18\) square units.
end

note: Zero coefficients
Do not write \(\frac{a_1}{a_2}\) when \(a_2=0\). For lines such as \(x=3\) and \(y=-1\), use \(a_1b_2-a_2b_1=0\) for parallel lines and \(a_1a_2+b_1b_2=0\) for perpendicular lines.
end

sum:
- Parallel to \(ax+by+c=0\): \(ax+by+k=0\). Perpendicular to it: \(bx-ay+k=0\).
- Perpendicular lines: \(a_1a_2+b_1b_2=0\).
- Parallelogram: find the opposite vertex through the centre. Area \(\left|\frac{(c_1-d_1)(c_2-d_2)}{a_1b_2-a_2b_1}\right|\).
- A line through the centre halves the area.
- Square: turn \((p,q)\) to \((-q,p)\) or \((q,-p)\).
- \(|x|+|y|\le a\) is a square of area \(2a^2\).
end

pyq: JM201904082P57 JM20240131275 JM20260123211

try:
Find the line through \((-1,4)\) perpendicular to \(2x+5y=1\). || \(5x-2y+13=0\)
For what value of \(k\) are \(kx+2y=3\) and \(3x-(k+1)y=5\) perpendicular? || \(k=2\)
Find the area of the parallelogram with sides \(y=x\), \(y=x+2\), \(y=3x\), \(y=3x+4\). || \(4\) square units
Find the foot of the altitude from \(A(5,5)\) of the triangle with \(B(0,0)\) and \(C(6,2)\). || \((6,2)\); the altitude ends at \(C\), so the triangle has a right angle there
Three vertices of a rhombus \(ABCD\) are \(A(0,0)\), \(B(3,4)\) and \(C(8,4)\). Find \(D\). || \((5,0)\)
end

# 7 | Forms of a Line
> Write the equation of a line from any two pieces of information.
> Choose the form that makes a question shortest.
> Use intercepts, the normal form and the distance form.
> Measure a distance along a given direction.

## One line, many forms
A line is fixed by two facts: two points, or a point and a direction, or two intercepts. Each pair of facts has its own form of the equation. All of them give the same line in the end.

Every line has an equation of the first degree, \(ax+by+c=0\), and every such equation (with \(a,b\) not both zero) is a line. This is the **general form**.

## Point, slope and two points
Let a line of slope \(m\) pass through \((x_1,y_1)\). For any other point \((x,y)\) of the line, the slope of the join is again \(m\): \(\frac{y-y_1}{x-x_1}=m\).

thm: Point-slope, two-point and slope-intercept forms
- Point-slope: \(y-y_1=m(x-x_1)\).
- Two-point: \(y-y_1=\frac{y_2-y_1}{x_2-x_1}(x-x_1)\).
- Slope-intercept: \(y=mx+c\), where \(c\) is the intercept on the \(y\)-axis.
- Vertical line: \(x=x_1\). Horizontal line: \(y=y_1\).
end

ex: From an inclination
Find the line through \((2,-1)\) with inclination \(135^\circ\).
sol:
\(m=\tan135^\circ=-1\).
\(y+1=-(x-2)\), that is, \(x+y-1=0\).
end

## The intercept form
Let the line meet the axes at \(A(a,0)\) and \(B(0,b)\), with \(a,b\neq0\). The two-point form becomes the following.

thm: Intercept form
\[\frac xa+\frac yb=1.\]
Here \(a\) and \(b\) may be negative. The triangle that the line forms with the axes has the area \(\frac12|ab|\). For the line \(px+qy+r=0\), this area is \(\frac{r^2}{2|pq|}\).
end

fig: l7a | The line cuts the axes at \((a,0)\) and \((0,b)\).

If \(P(h,k)\) is the midpoint of the part of the line between the axes, then \(a=2h\) and \(b=2k\), and the line is
\[\frac xh+\frac yk=2.\]

ex: Part between the axes bisected at a point
The part of a line between the axes is bisected at \((3,-2)\). Find the line.
sol:
\(\frac x3+\frac{y}{-2}=2\), that is, \(2x-3y=12\).
end

ex: Area with the axes
A line through \((1,4)\) makes positive intercepts on the axes and forms with them a triangle of area 9. Find the line.
sol:
Let the intercepts be \(a,b\). Then \(ab=18\) and \(\frac1a+\frac4b=1\), that is, \(b+4a=ab=18\).
So \(a(18-4a)=18\), or \(2a^2-9a+9=0\). This gives \(a=3\) or \(a=\frac32\).
\(a=3,\ b=6\): \(2x+y=6\).
\(a=\frac32,\ b=12\): \(8x+y=12\).
end

note: Equal intercepts
If a question says "equal intercepts", take \(a=b\), so the line is \(x+y=a\). If it says "intercepts equal in magnitude", take \(x-y=a\) as well. A line through the origin has both intercepts zero, and it must be checked separately. The intercept form cannot show it.
end

## The normal form
Draw the perpendicular \(ON\) from the origin to the line. Let its length be \(p>0\) and let it make the angle \(\alpha\) with the positive \(x\)-axis, \(0\le\alpha<360^\circ\). In the right triangles \(ONA\) and \(ONB\), \(OA=\frac{p}{\cos\alpha}\) and \(OB=\frac{p}{\sin\alpha}\). Put these in the intercept form.

fig: l7b | \(ON=p\) is perpendicular to the line and makes the angle \(\alpha\) with the \(x\)-axis.

thm: Normal form
\[x\cos\alpha+y\sin\alpha=p,\qquad p>0.\]
To change \(ax+by+c=0\) to this form, take the constant to the right side, make it positive, and divide by \(\sqrt{a^2+b^2}\).
end

ex: Writing the normal form
Write \(x-y+3\sqrt2=0\) in the normal form.
sol:
The constant must be positive on the right side: \(-x+y=3\sqrt2\).
Divide by \(\sqrt2\): \(-\frac{1}{\sqrt2}x+\frac{1}{\sqrt2}y=3\).
\(\cos\alpha=-\frac1{\sqrt2}\) and \(\sin\alpha=\frac1{\sqrt2}\), so \(\alpha=135^\circ\) and \(p=3\).
The line is \(x\cos135^\circ+y\sin135^\circ=3\).
end

ex: From the perpendicular
The perpendicular from the origin to a line has length 4 and makes \(60^\circ\) with the positive \(x\)-axis. Find the line.
sol:
\(x\cos60^\circ+y\sin60^\circ=4\), that is, \(x+\sqrt3y=8\).
end

## The distance form
Let a line through \(P(x_1,y_1)\) have the inclination \(\theta\). Move along it through a distance \(r\). The horizontal part of this move is \(r\cos\theta\) and the vertical part is \(r\sin\theta\).

fig: l7c | A move of length \(r\) along the line changes \(x\) by \(r\cos\theta\) and \(y\) by \(r\sin\theta\).

thm: Distance form (parametric form)
\[\frac{x-x_1}{\cos\theta}=\frac{y-y_1}{\sin\theta}=r,\qquad\text{so}\quad (x,y)=(x_1+r\cos\theta,\ y_1+r\sin\theta).\]
\(|r|\) is the distance of \((x,y)\) from \(P\). Points on opposite sides of \(P\) have values of \(r\) with opposite signs.
end

Use this form whenever a question speaks of a distance **measured along a line** or "parallel to a line". It gives the distance without finding the point of intersection.

ex: Distance measured along a direction
Find the distance of \((1,2)\) from the line \(2x+y=15\), measured parallel to a line of slope \(\frac34\).
sol:
\(\tan\theta=\frac34\), so \(\cos\theta=\frac45\) and \(\sin\theta=\frac35\).
A point at distance \(r\) is \(\left(1+\frac{4r}{5},\ 2+\frac{3r}{5}\right)\).
Put it in the line: \(2+\frac{8r}{5}+2+\frac{3r}{5}=15\), so \(\frac{11r}{5}=11\) and \(r=5\).
The distance is 5. The point reached is \((5,5)\).
end

ex: Direction from a distance
A line through \((2,1)\) meets \(x+y=5\) at a distance 2 from \((2,1)\). Find the line.
sol:
The point is \((2+2\cos\theta,\ 1+2\sin\theta)\). Put it in \(x+y=5\): \(\cos\theta+\sin\theta=1\).
So \(\theta=0^\circ\) or \(\theta=90^\circ\).
The lines are \(y=1\) and \(x=2\).
end

## Turning a line about one of its points
When a line turns about a point \(P\), the point \(P\) stays and the inclination changes. Add the angle for an anticlockwise turn and subtract it for a clockwise turn.

ex: A line that turns
The line through \((3,0)\) with inclination \(60^\circ\) turns about this point through \(15^\circ\) anticlockwise. Find its new equation.
sol:
The new inclination is \(75^\circ\) and \(\tan75^\circ=2+\sqrt3\).
The line is \(y=(2+\sqrt3)(x-3)\).
end

## Which form should I choose?
- A point and a direction: point-slope form.
- Anything about the axes, intercepts or the triangle with the axes: intercept form.
- The perpendicular from the origin: normal form.
- A length along the line: distance form.
- A line through the intersection of two lines: the family \(L_1+\lambda L_2=0\), studied in the last lecture.

sum:
- \(y-y_1=m(x-x_1)\), \(y=mx+c\), \(\frac xa+\frac yb=1\).
- Area with the axes: \(\frac12|ab|\).
- Bisected at \((h,k)\): \(\frac xh+\frac yk=2\).
- Normal form: \(x\cos\alpha+y\sin\alpha=p\) with \(p>0\).
- Distance form: \((x_1+r\cos\theta,\ y_1+r\sin\theta)\).
end

pyq: JM20240129281 JM20250402212 JM20260124217

try:
Find the line that passes through \((2,5)\) and has equal non-zero intercepts on the axes. || \(x+y=7\)
Write \(\sqrt3x+y+10=0\) in the normal form. || \(x\cos210^\circ+y\sin210^\circ=5\)
Find the area of the triangle formed by \(3x-4y=24\) and the axes. || \(24\) square units
Find the points on the line \(3x-4y=1\) at a distance 5 from \((3,2)\). || \((7,5)\) and \((-1,-1)\)
A line through \((3,4)\) meets the axes at \(A\) and \(B\), and \((3,4)\) divides \(AB\) in the ratio \(1:2\), where \(A\) is on the \(x\)-axis. Find the line. || \(8x+3y=36\)
end

# 9 | Distance From a Line
> Find the distance of a point from a line, and see why the formula works.
> Find the distance between two parallel lines.
> Decide on which side of a line a point lies.
> Find lines and points that are at a given distance.

## The distance of a point from a line
The distance of a point \(P\) from a line is the length of the perpendicular \(PN\). It is the shortest of all distances from \(P\) to points of the line.

Take the line \(ax+by+c=0\) and the point \(P(x_1,y_1)\). The perpendicular has the direction of \((a,b)\). By the distance form, the point at distance \(r\) from \(P\) in this direction is
\[\left(x_1+\frac{ar}{\sqrt{a^2+b^2}},\ y_1+\frac{br}{\sqrt{a^2+b^2}}\right).\]
It is on the line when \(ax_1+by_1+c+r\,\frac{a^2+b^2}{\sqrt{a^2+b^2}}=0\), that is, \(r=-\frac{ax_1+by_1+c}{\sqrt{a^2+b^2}}\).

fig: l9a | \(PN\) is perpendicular to the line, and \(PN\) is the shortest distance.

thm: Distance of a point from a line
\[d=\frac{|ax_1+by_1+c|}{\sqrt{a^2+b^2}}.\]
The distance of the origin is \(\frac{|c|}{\sqrt{a^2+b^2}}\).
end

ex: A direct use
Find the distance of \((3,-1)\) from \(5x+12y-16=0\).
sol:
\(d=\frac{|15-12-16|}{\sqrt{25+144}}=\frac{13}{13}=1\).
end

Let a line have intercepts \(a\) and \(b\). Its distance \(p\) from the origin satisfies \(p=\frac{1}{\sqrt{\frac{1}{a^2}+\frac{1}{b^2}}}\), so
\[\frac{1}{p^2}=\frac1{a^2}+\frac1{b^2}.\]

## The distance between parallel lines
Take any point of the first line and find its distance from the second.

thm: Distance between parallel lines
The distance between \(ax+by+c_1=0\) and \(ax+by+c_2=0\) is
\[d=\frac{|c_1-c_2|}{\sqrt{a^2+b^2}}.\]
end

note: Make the coefficients equal first
The formula needs the **same** \(a\) and \(b\) in both equations. For \(3x-4y+7=0\) and \(6x-8y-6=0\), first divide the second by 2.
end

ex: Parallel lines
Find the distance between \(3x-4y+7=0\) and \(6x-8y-6=0\).
sol:
The second line is \(3x-4y-3=0\).
\(d=\frac{|7+3|}{5}=2\).
end

The lines at a distance \(d\) from \(ax+by+c=0\) are \(ax+by+c\pm d\sqrt{a^2+b^2}=0\), one on each side.

ex: Lines at a given distance from the origin
Find the lines parallel to \(5x-12y+26=0\) at a distance 3 from the origin.
sol:
Let the line be \(5x-12y+k=0\). Then \(\frac{|k|}{13}=3\), so \(k=\pm39\).
The lines are \(5x-12y+39=0\) and \(5x-12y-39=0\).
end

## Lines through a point at a given distance from another point
Let a line through \(P\) turn about \(P\). How far can it be from a point \(O\)? In the figure, \(OPN\) is a right triangle with hypotenuse \(OP\), so \(ON\le OP\).

fig: l9b | The distance \(ON\) is never more than \(OP\). It equals \(OP\) for the line perpendicular to \(OP\).

thm: The farthest line through a point
Among all lines through \(P\), the one farthest from \(O\) is perpendicular to \(OP\), and its distance is \(OP\). So the number of lines through \(P\) at a distance \(d>0\) from \(O\) is two if \(d<OP\), one if \(d=OP\) and none if \(d>OP\).
end

ex: The farthest line
Find the line through \((3,4)\) that is farthest from the origin.
sol:
The slope of \(OP\) is \(\frac43\), so the line has slope \(-\frac34\).
\(y-4=-\frac34(x-3)\), that is, \(3x+4y=25\). Its distance from the origin is 5.
end

ex: Two lines at a given distance
Find the lines through \((4,0)\) at a distance 2 from the origin.
sol:
Let the line be \(y=m(x-4)\), or \(mx-y-4m=0\).
\(\frac{4|m|}{\sqrt{1+m^2}}=2\), so \(4m^2=1+m^2\) and \(m=\pm\frac{1}{\sqrt3}\).
The lines are \(x-\sqrt3y=4\) and \(x+\sqrt3y=4\).
end

## On which side of a line is a point?
Put the point in the left side of \(L\equiv ax+by+c=0\) and call the result \(L_1\). The line divides the plane into two halves. The value of \(L\) is positive in one half and negative in the other, because it can change sign only by passing through zero, that is, on the line.

fig: l9c | \(L\) has one sign on each side of the line.

thm: Position of two points
\(P\) and \(Q\) are on the same side of the line \(L=0\) when \(L_P\) and \(L_Q\) have the same sign, and on opposite sides when the signs are opposite. In particular, \(P\) is on the origin side when \(L_P\) has the same sign as \(c\).
If \(b>0\), then \(L_P>0\) means that \(P\) is **above** the line.
end

ex: Same side or opposite sides?
Are \((1,1)\) and \((-2,3)\) on the same side of \(2x-3y+4=0\)?
sol:
At \((1,1)\): \(2-3+4=3>0\).
At \((-2,3)\): \(-4-9+4=-9<0\).
The signs are opposite, so the points are on opposite sides.
end

A point is **inside a triangle** when, for each side, it lies on the same side of it as the opposite vertex. A sketch often decides the signs at once.

fig: l9d | Points \((a,2)\) move on the line \(y=2\). They are inside the triangle between \(Q\) and \(R\).

ex: A point inside a triangle
For which values of \(a\) is \((a,2)\) inside the triangle formed by \(x-y+2=0\), \(x+y-6=0\) and \(y=1\)?
sol:
The vertices are \((2,4)\), \((-1,1)\) and \((5,1)\), so the point \((2,2)\) is inside.
At \((2,2)\): \(x-y+2>0\), \(x+y-6<0\) and \(y>1\). The point \((a,2)\) must give the same signs.
\(a-2+2>0\) gives \(a>0\). \(a+2-6<0\) gives \(a<4\). The third condition is true.
So \(0<a<4\).
end

## Points of a line at a given distance from another line
Take a general point of the first line with one parameter. The modulus gives two answers.

ex: Two points on a line
Find the points of \(x+y=4\) that are at a distance 1 from \(4x+3y=10\).
sol:
A point of the first line is \((t,4-t)\).
\(\frac{|4t+3(4-t)-10|}{5}=1\), so \(|t+2|=5\) and \(t=3\) or \(t=-7\).
The points are \((3,1)\) and \((-7,11)\).
end

## Equilateral triangles
In an equilateral triangle of side \(s\) the height is \(\frac{\sqrt3}{2}s\). So if a vertex and the opposite side are given, the distance \(d\) between them is the height, and
\[s=\frac{2d}{\sqrt3},\qquad \text{area}=\frac{d^2}{\sqrt3}.\]

ex: Area from a vertex and a side
One vertex of an equilateral triangle is \((2,3)\) and the opposite side is along \(x+y=1\). Find its area.
sol:
\(d=\frac{|2+3-1|}{\sqrt2}=2\sqrt2\).
Area \(=\frac{d^2}{\sqrt3}=\frac{8}{\sqrt3}\) square units.
end

sum:
- Point to line: \(\frac{|ax_1+by_1+c|}{\sqrt{a^2+b^2}}\).
- Parallel lines: \(\frac{|c_1-c_2|}{\sqrt{a^2+b^2}}\), with equal coefficients.
- Intercepts \(a,b\): \(\frac1{p^2}=\frac1{a^2}+\frac1{b^2}\).
- The farthest line through \(P\) from \(O\) is perpendicular to \(OP\).
- Same sign of \(L\): same side of the line.
- Equilateral triangle with height \(d\): area \(\frac{d^2}{\sqrt3}\).
end

pyq: JM20240127284 JM20250122224 JM20200905190

try:
Find the distance of \((-2,3)\) from \(12x-5y=0\). || \(3\)
Find the distance between \(5x+12y=9\) and \(10x+24y+8=0\). || \(1\)
Find the lines parallel to \(3x+4y=5\) at a distance 2 from it. || \(3x+4y=15\) and \(3x+4y=-5\)
A line has equal positive intercepts and is at a distance \(3\sqrt2\) from the origin. Find it. || \(x+y=6\)
For which values of \(k\) are \((k,1)\) and \((0,0)\) on the same side of \(2x+y=5\)? || \(k<2\)
end

# 10 | Foot, Image and Reflection
> Find the foot of a perpendicular and the image of a point in one line of work.
> Reflect points, lines and rays of light.
> Find shortest paths with a mirror.
> Find the least area or intercept sum of a line through a fixed point.
> Follow a point through reflections, shifts and turns.

## The foot of the perpendicular
Let \(N(h,k)\) be the foot of the perpendicular from \(P(x_1,y_1)\) to \(ax+by+c=0\). The perpendicular has the direction \((a,b)\), so
\[\frac{h-x_1}{a}=\frac{k-y_1}{b}=\lambda\ \Rightarrow\ h=x_1+a\lambda,\quad k=y_1+b\lambda.\]
\(N\) is on the line, so \(a(x_1+a\lambda)+b(y_1+b\lambda)+c=0\). This gives \(\lambda=-\frac{ax_1+by_1+c}{a^2+b^2}\).

The **image** \(P'\) of \(P\) is as far behind the mirror as \(P\) is in front of it. So \(N\) is the midpoint of \(PP'\), and the move from \(P\) to \(P'\) is twice the move from \(P\) to \(N\).

fig: l10a | \(N\) is the foot of the perpendicular and the midpoint of \(PP'\).

thm: Foot and image
\[\text{Foot: }\ \frac{h-x_1}{a}=\frac{k-y_1}{b}=-\frac{ax_1+by_1+c}{a^2+b^2},\]
\[\text{Image: }\ \frac{h-x_1}{a}=\frac{k-y_1}{b}=-\frac{2(ax_1+by_1+c)}{a^2+b^2}.\]
end

ex: Foot and image together
Find the foot of the perpendicular from \((2,3)\) to \(x+2y-3=0\) and the image of \((2,3)\) in this line.
sol:
\(ax_1+by_1+c=2+6-3=5\) and \(a^2+b^2=5\).
Foot: \(\frac{h-2}{1}=\frac{k-3}{2}=-1\), so \(N=(1,1)\).
Image: \(\frac{h-2}{1}=\frac{k-3}{2}=-2\), so \(P'=(0,-1)\).
Check: the midpoint of \((2,3)\) and \((0,-1)\) is \((1,1)\).
end

For simple mirrors no formula is needed. The image of \((x,y)\) is

- \((x,-y)\) in the \(x\)-axis and \((-x,y)\) in the \(y\)-axis;
- \((y,x)\) in the line \(y=x\) and \((-y,-x)\) in the line \(y=-x\);
- \((2a-x,\ y)\) in the line \(x=a\) and \((x,\ 2b-y)\) in the line \(y=b\).

## The image of a line
A line and its image meet **on the mirror**, because a point of the mirror is its own image. So find the point where the line meets the mirror, and the image of one more point of the line. If the line is parallel to the mirror, its image is parallel too, at the same distance on the other side.

ex: Image of a line
Find the image of the line \(x+2y=4\) in the mirror \(x-y-1=0\).
sol:
The line meets the mirror at \((2,1)\).
Another point of the line is \((4,0)\). Its image: \(\frac{h-4}{1}=\frac{k-0}{-1}=-\frac{2(4-0-1)}{2}=-3\), so it is \((1,3)\).
The image is the line through \((2,1)\) and \((1,3)\): \(2x+y=5\).
end

## Rays of light
When light is reflected, the angle of incidence equals the angle of reflection. This means that the reflected ray, produced backwards, passes through the **image** of the starting point.

fig: l10b | The reflected ray \(AQ\) seems to come from \(P'\), the image of \(P\).

So join the image \(P'\) to the point \(Q\) that the reflected ray reaches. The line \(P'Q\) cuts the mirror at the point of reflection \(A\).

ex: Reflection at the \(x\)-axis
A ray from \(P(1,4)\) is reflected at the \(x\)-axis and passes through \(Q(7,2)\). Find the point of reflection and the length of the path.
sol:
The image of \(P\) in the \(x\)-axis is \(P'(1,-4)\).
The slope of \(P'Q\) is \(\frac{2+4}{7-1}=1\), so \(P'Q\) is \(y=x-5\). It meets the \(x\)-axis at \(A(5,0)\).
The path is \(PA+AQ=P'A+AQ=P'Q=\sqrt{36+36}=6\sqrt2\).
end

For a ray that meets the \(x\)-axis, the reflected ray has the opposite slope and passes through the same point of the axis. So for the \(x\)-axis simply change \(y\) to \(-y\) in the equation.

## Shortest path and greatest difference
Let \(P\) and \(Q\) be on the same side of a line, and let \(A\) be a point of the line. For every \(A\), \(PA+AQ=P'A+AQ\ge P'Q\). Equality holds when \(A\) is on the segment \(P'Q\).

thm: Least sum and greatest difference
For two points \(P,Q\) on the **same side** of a line and \(A\) on the line:
- \(PA+AQ\) is least when \(A\) is on \(P'Q\), and the least value is \(P'Q\);
- \(|PA-AQ|\) is greatest when \(A\) is on the line \(PQ\), and the greatest value is \(PQ\) (if \(PQ\) is not parallel to the line).
If the points are on opposite sides, the two methods change places.
end

fig: l10c | \(PA+AQ=P'A+AQ\), so the path is shortest when \(P',A,Q\) are in one line.

ex: Greatest difference
\(P\) is \((1,3)\) and \(Q\) is \((5,1)\). Find the point \(A\) of the \(x\)-axis for which \(|PA-QA|\) is greatest.
sol:
Both points are above the \(x\)-axis, so \(A\) is on the line \(PQ\).
The slope of \(PQ\) is \(-\frac12\), so \(PQ\) is \(y-1=-\frac12(x-5)\). Put \(y=0\): \(x=7\).
\(A=(7,0)\), and the greatest difference is \(PQ=\sqrt{16+4}=2\sqrt5\).
end

## A line through a fixed point: least area and least sum
Let a line through a fixed point \(F(h,k)\), \(h,k>0\), cut the positive axes at \(A(a,0)\) and \(B(0,b)\). Then \(\frac ha+\frac kb=1\).

**Least area.** The two positive numbers \(\frac ha\) and \(\frac kb\) have the sum 1. By AM \(\ge\) GM, \(\frac12\ge\sqrt{\frac{hk}{ab}}\), so \(ab\ge4hk\) and the area \(\frac12ab\ge2hk\). Equality holds when \(\frac ha=\frac kb=\frac12\), that is, when \(F\) is the midpoint of \(AB\).

**Least sum of intercepts.** \(a+b=(a+b)\left(\frac ha+\frac kb\right)=h+k+\frac{hb}{a}+\frac{ka}{b}\ge h+k+2\sqrt{hk}\).

fig: l10d | The triangle \(OAB\) is smallest when \(F\) is the midpoint of \(AB\).

thm: Line through \((h,k)\) that cuts the positive axes
- Least area of triangle \(OAB\): \(2hk\), for the line \(\frac xh+\frac yk=2\).
- Least value of \(OA+OB\): \(\left(\sqrt h+\sqrt k\right)^2\), with \(a=h+\sqrt{hk}\) and \(b=k+\sqrt{hk}\).
end

ex: Both least values
A line through \((2,8)\) cuts the positive axes at \(A\) and \(B\). Find the least area of \(OAB\) and the least value of \(OA+OB\).
sol:
Least area \(=2\cdot2\cdot8=32\), for the line \(\frac x4+\frac{y}{16}=1\).
Least sum \(=\left(\sqrt2+2\sqrt2\right)^2=18\). Here \(\sqrt{hk}=4\), so \(a=6\) and \(b=12\).
end

note: The two lines are different
The line of least area is not the line of least intercept sum. In the last example they are \(4x+y=16\) and \(2x+y=12\).
end

## A chain of transformations
A question may move a point several times. Work step by step, in the given order.

- **Translation** by \(p\) to the right and \(q\) up: \((x,y)\to(x+p,\ y+q)\).
- **Reflection** in a line: use the image.
- **Rotation** about the origin through the angle \(\theta\) anticlockwise: \((x,y)\to(x\cos\theta-y\sin\theta,\ x\sin\theta+y\cos\theta)\).

The rotation formula comes from polar form. If \(x=r\cos\alpha\) and \(y=r\sin\alpha\), the new point is \((r\cos(\alpha+\theta),\ r\sin(\alpha+\theta))\). A turn through \(90^\circ\) gives \((-y,x)\).

ex: Three steps
The point \((4,2)\) is reflected in \(y=x\), then moved 1 unit in the positive direction of the \(x\)-axis, and then turned through \(90^\circ\) anticlockwise about the origin. Find its final position.
sol:
Reflection in \(y=x\): \((2,4)\).
Translation: \((3,4)\).
Rotation through \(90^\circ\): \((-4,3)\).
end

To rotate about a point \(C\) that is not the origin, subtract \(C\), rotate, and add \(C\) again.

sum:
- Foot: \(\frac{h-x_1}{a}=\frac{k-y_1}{b}=-\frac{ax_1+by_1+c}{a^2+b^2}\). For the image, double the right side.
- A line and its image meet on the mirror.
- The reflected ray passes through the image of the starting point.
- Least \(PA+AQ\): use the image. Greatest \(|PA-AQ|\): use the line \(PQ\).
- Line through \((h,k)\): least area \(2hk\), least intercept sum \((\sqrt h+\sqrt k)^2\).
end

pyq: JM20200906288 JM20240408292 JM20240406194

try:
Find the image of \((1,2)\) in the line \(x-3y+4=0\). || \(\left(\frac65,\frac75\right)\)
Find the foot of the perpendicular from the origin to \(3x+4y=25\). || \((3,4)\)
Find the least value of \(PA+AQ\) for \(P(0,2)\), \(Q(12,3)\) and \(A\) on the \(x\)-axis. || \(13\)
The image of a point in the line \(x+y=5\) is \((1,2)\). Find the point. || \((3,4)\)
Find the least area of the triangle that a line through \((3,4)\) forms with the positive axes. || \(24\) square units
end

# 13 | Concurrent Lines and Angle Bisectors
> Write every line through the intersection of two lines.
> Test whether three lines meet at one point.
> Find a fixed point through which all lines of a family pass.
> Write both angle bisectors, and choose the acute one or the one that contains the origin.
> Use a bisector to find a side of a triangle.

## All lines through the intersection of two lines
Let \(L_1=0\) and \(L_2=0\) be two lines that meet at \(P\). Look at the equation \(L_1+\lambda L_2=0\). It is of the first degree, so it is a line. At \(P\) both \(L_1\) and \(L_2\) are zero, so \(P\) satisfies it for every \(\lambda\).

fig: l13a | Each value of \(\lambda\) gives one line through \(P\).

thm: Family of lines
Every line through the intersection of \(L_1=0\) and \(L_2=0\), except \(L_2=0\) itself, is
\[L_1+\lambda L_2=0\]
for one value of \(\lambda\). One more condition fixes \(\lambda\).
end

The advantage is that you do not have to find \(P\).

ex: Choosing a line of the family
Find the line through the intersection of \(x+y-3=0\) and \(2x-y-3=0\) that passes through \((0,5)\).
sol:
The family is \((x+y-3)+\lambda(2x-y-3)=0\).
Put \((0,5)\): \(2-8\lambda=0\), so \(\lambda=\frac14\).
\(4(x+y-3)+(2x-y-3)=0\) gives \(6x+3y-15=0\).
The line is \(2x+y-5=0\).
end

## Three concurrent lines
Three lines are **concurrent** if they pass through one point. Find the intersection of the two easiest lines and put it in the third.

thm: Condition for concurrency
If the lines \(a_ix+b_iy+c_i=0\) \((i=1,2,3)\) are concurrent, then
\[\begin{vmatrix}a_1&b_1&c_1\\a_2&b_2&c_2\\a_3&b_3&c_3\end{vmatrix}=0.\]
end

note: The determinant can be zero without a common point
The determinant is also zero when all three lines are parallel, or when two of them are the same line. So check that at least two of the lines really meet at one point.
end

ex: Finding a coefficient
The lines \(x+2y-5=0\), \(3x-y-1=0\) and \(kx+3y-4=0\) are concurrent. Find \(k\).
sol:
The first two lines meet at \((1,2)\).
Put it in the third: \(k+6-4=0\), so \(k=-2\).
end

Three different lines form **no triangle** in exactly these cases: they are concurrent, or at least two of them are parallel. A question that asks for all values of a parameter for which no triangle is formed needs all the cases.

ex: Lines that do not form a triangle
For which values of \(k\) do \(x+y=4\), \(x-y=2\) and \(2x+ky=9\) not form a triangle?
sol:
Concurrent: the first two meet at \((3,1)\), so \(6+k=9\) and \(k=3\).
Parallel to the first: \(\frac21=\frac k1\), so \(k=2\).
Parallel to the second: \(\frac21=\frac{k}{-1}\), so \(k=-2\).
So \(k=3,\ 2\) or \(-2\).
end

## Finding the fixed point of a family
Suppose the coefficients of a line are not fixed but are tied by one linear relation. Then all these lines pass through one fixed point. There are two ways to see it.

**A relation between \(a,b,c\).** Compare the relation with \(ax+by+c=0\), after making the coefficient of \(c\) equal to 1.

ex: Coefficients in A.P.
If \(a,b,c\) are in A.P., show that the line \(ax+by+c=0\) passes through a fixed point.
sol:
\(2b=a+c\), so \(a-2b+c=0\).
Compare with \(ax+by+c=0\): it is satisfied by \(x=1,\ y=-2\).
All these lines pass through \((1,-2)\).
end

**A parameter in the equation.** Collect the terms with the parameter and the terms without it. The line then has the form \(L_1+\lambda L_2=0\), and the fixed point is the intersection of \(L_1=0\) and \(L_2=0\).

ex: One parameter
Through which fixed point do all the lines \((1+2k)x+(1-k)y=5+k\) pass?
sol:
\((x+y-5)+k(2x-y-1)=0\).
Solve \(x+y=5\) and \(2x-y=1\): \(x=2,\ y=3\).
The fixed point is \((2,3)\).
end

## The bisectors of the angles between two lines
A point is on a bisector of the angle between two lines exactly when it is at **equal distances** from both lines. This gives both bisectors at once.

thm: Angle bisectors
The bisectors of the angles between \(a_1x+b_1y+c_1=0\) and \(a_2x+b_2y+c_2=0\) are
\[\frac{a_1x+b_1y+c_1}{\sqrt{a_1^2+b_1^2}}=\pm\frac{a_2x+b_2y+c_2}{\sqrt{a_2^2+b_2^2}}.\]
They are perpendicular to each other.
end

fig: l13b | The two bisectors are perpendicular. A point of a bisector is at equal distances from both lines.

Now we must know which sign gives which bisector. First write both equations with **positive constants** \(c_1,c_2\).

- **The angle that contains the origin.** At the origin both left sides are positive. Inside this angle they keep the same sign, so equal distances mean equal values. The \(+\) sign gives the bisector of the angle that contains the origin.
- **The acute angle.** Calculate \(a_1a_2+b_1b_2\). If it is positive, the origin lies in the obtuse angle, so \(+\) gives the obtuse bisector and \(-\) the acute one. If it is negative, \(+\) gives the acute bisector.

The reason for the second rule is this. With \(c_1,c_2>0\), the directions \((a_1,b_1)\) and \((a_2,b_2)\) both point from the lines towards the side of the origin. The angle between these two perpendiculars and the angle of the lines that contains the origin add up to \(180^\circ\). So a positive product means an acute angle between the perpendiculars and an obtuse angle around the origin.

ex: Naming the two bisectors
Find the bisectors of the angles between \(3x-4y+7=0\) and \(12x+5y-2=0\). Which one bisects the acute angle? Which one bisects the angle that contains the origin?
sol:
Make the constants positive: \(3x-4y+7=0\) and \(-12x-5y+2=0\).
\(\frac{3x-4y+7}{5}=\pm\frac{-12x-5y+2}{13}\).
With \(+\): \(39x-52y+91=-60x-25y+10\), so \(11x-3y+9=0\).
With \(-\): \(39x-52y+91=60x+25y-10\), so \(21x+77y-101=0\).
\(a_1a_2+b_1b_2=(3)(-12)+(-4)(-5)=-16<0\), so the \(+\) sign gives the acute bisector.
So \(11x-3y+9=0\) bisects the acute angle, and it also bisects the angle that contains the origin.
end

## The bisector of an angle of a triangle
The internal bisector of angle \(A\) meets \(BC\) at a point \(D\) with \(BD:DC=AB:AC\). Find \(D\) by the section formula and join it to \(A\).

ex: Internal bisector from three vertices
Find the internal bisector of angle \(A\) of the triangle \(A(1,1)\), \(B(4,5)\), \(C(6,13)\).
sol:
\(AB=\sqrt{9+16}=5\) and \(AC=\sqrt{25+144}=13\). So \(BD:DC=5:13\).
\(D=\left(\frac{5\cdot6+13\cdot4}{18},\frac{5\cdot13+13\cdot5}{18}\right)=\left(\frac{41}{9},\frac{65}{9}\right)\).
The slope of \(AD\) is \(\frac{65/9-1}{41/9-1}=\frac{56}{32}=\frac74\).
The bisector is \(y-1=\frac74(x-1)\), that is, \(7x-4y-3=0\).
end

You can check the direction in another way. Add the unit moves along \(AB\) and \(AC\): \(\left(\frac35,\frac45\right)+\left(\frac{5}{13},\frac{12}{13}\right)=\left(\frac{64}{65},\frac{112}{65}\right)\). Its slope is \(\frac{112}{64}=\frac74\).

## A bisector is a mirror
The two sides of an angle are images of each other in its bisector. So if a bisector through \(B\) is known, the image of \(A\) in it lies on the line \(BC\). This is the key to questions that give bisectors and ask for a side.

fig: l13c | The image of \(A\) in the bisector of \(B\), and its image in the bisector of \(C\), both lie on \(BC\).

ex: A side from two bisectors
In triangle \(ABC\), \(A\) is \((3,-1)\). The internal bisectors of the angles \(B\) and \(C\) are \(x=0\) and \(y=x\). Find the side \(BC\).
sol:
The image of \(A\) in \(x=0\) is \((-3,-1)\). The image of \(A\) in \(y=x\) is \((-1,3)\). Both are on \(BC\).
The slope of \(BC\) is \(\frac{3+1}{-1+3}=2\).
\(BC\) is \(y-3=2(x+1)\), that is, \(2x-y+5=0\).
end

If a **median** or an **altitude** is given in place of a bisector, use its own property: the midpoint of a side lies on the median, and a side is perpendicular to its altitude.

sum:
- Lines through the intersection of \(L_1=0\) and \(L_2=0\): \(L_1+\lambda L_2=0\).
- Concurrency: put the intersection of two lines in the third.
- No triangle: concurrent lines, or two parallel lines.
- A linear relation between the coefficients means a fixed point.
- Bisectors: equal distances with \(\pm\). With positive constants, \(+\) is the bisector of the angle that contains the origin. It is the acute bisector when \(a_1a_2+b_1b_2<0\).
- The image of \(A\) in the bisector of \(B\) lies on \(BC\).
end

pyq: JM20250403207 JM20240127285 JM20260404111

try:
Find the line through the intersection of \(x-2y+3=0\) and \(2x+y-4=0\) that is parallel to the \(x\)-axis. || \(y=2\)
Find \(k\) if \(2x-3y=7\), \(3x-4y=10\) and \(kx+y=1\) are concurrent. || \(k=1\)
If \(2a+3b+c=0\), through which fixed point does \(ax+by+c=0\) always pass? || \((2,3)\)
Find the bisectors of the angles between \(x+y=2\) and \(x-y=0\). || \(x=1\) and \(y=1\)
Find the bisector of the acute angle between \(4x+3y+5=0\) and \(3x+4y+2=0\). || \(x-y+3=0\) bisects one angle and \(x+y+1=0\) the other; the acute one is \(x+y+1=0\)
end
