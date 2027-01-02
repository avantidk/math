cover: l3e
about:
A straight line is the simplest curve of coordinate geometry, and every later chapter uses it: the tangent of a circle, the axis of a parabola, the asymptotes of a hyperbola are all lines. In this chapter you learn to turn a picture into an equation, and an equation back into a picture.
Most questions join two or three small ideas: a slope, a distance, a ratio, an image. So the formulas are few. What needs practice is to see which one to use.
end
need:
- Coordinates of a point and the four quadrants
- Similar triangles and the theorem of Pythagoras
- \(\tan\theta\) of the usual angles, and the formula for \(\tan(A-B)\)
- Linear equations in two unknowns
end
part: 1-3 | Points, triangles and paths | First work with points only: distance, ratio, area, the centres of a triangle and the path of a moving point.
part: 4-6 | Lines and their equations | Then the slope: angles between lines, parallel and perpendicular lines, and the forms of the equation of a line.
part: 7-9 | Distance, reflection and families | At last the ideas that decide most JEE questions: distance from a line, image in a line, angle bisectors and lines through a fixed point.

# 2 | Distance, Section Formula and Area
> Use the distance formula to find lengths and to name a figure.
> Divide a segment in any ratio, inside or outside.
> Find areas, and test whether three points are in one line.
> Compare areas without finding any coordinates.

start: How does a delivery app know your distance?
The app knows two pairs of numbers: where the rider is and where you are. From only these four numbers it finds the distance, the point halfway, and even the area of the zone the rider covers. In this lecture you learn to do the same.
end

## The distance between two points
Coordinates turn geometry into algebra. A point becomes a pair of numbers, and the first thing we need is the length between two such pairs.

thm: Distance formula
\[AB=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}.\]
The distance of \((x,y)\) from the origin is \(\sqrt{x^2+y^2}\).
end

proof: \(AB=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}\)
fig: l2a | Distance between two points
Draw a line through \(A\) parallel to the \(x\)-axis and a line through \(B\) parallel to the \(y\)-axis. They meet at \(N(x_2,y_1)\), and \(\angle ANB=90^\circ\).
\(AN\) is horizontal and \(NB\) is vertical, so \(AN=|x_2-x_1|\) and \(NB=|y_2-y_1|\).
By the theorem of Pythagoras, \(AB^2=AN^2+NB^2=(x_2-x_1)^2+(y_2-y_1)^2\).
\(AB\) is a length, so we take the positive root.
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

thm: Section formula
The point that divides the join of \(A(x_1,y_1)\) and \(B(x_2,y_2)\) in the ratio \(m:n\) is
\[\left(\frac{mx_2+nx_1}{m+n},\ \frac{my_2+ny_1}{m+n}\right)\ \text{internally},\qquad \left(\frac{mx_2-nx_1}{m-n},\ \frac{my_2-ny_1}{m-n}\right)\ \text{externally}.\]
The midpoint is \(\left(\frac{x_1+x_2}{2},\frac{y_1+y_2}{2}\right)\).
end

proof: the coordinates of \(P\)
fig: l2b | \(P\) divides \(AB\) in the ratio \(m:n\)
Draw \(AM\) and \(PN\) parallel to the \(x\)-axis, \(MP\) and \(NB\) parallel to the \(y\)-axis.
The right triangles \(AMP\) and \(PNB\) have equal angles at \(A\) and \(P\), so they are similar.
Therefore \(\dfrac{AM}{PN}=\dfrac{AP}{PB}\), that is, \(\dfrac{x-x_1}{x_2-x}=\dfrac mn\).
Cross-multiply: \(nx-nx_1=mx_2-mx\), so \(x=\dfrac{mx_2+nx_1}{m+n}\). The vertical legs give \(y\) in the same way.
If \(P\) is outside the segment, \(PB\) is measured in the opposite direction. Then \(n\) changes to \(-n\), which gives the external formula.
For \(m=n\) the formula gives the midpoint.
end

Notice that \(m\), the part next to \(A\), multiplies the coordinates of \(B\). If the ratio is not known, take it as \(k:1\). There is then only one unknown. A negative value of \(k\) means that the division is external.

exq: JM202304061102 | Lines through the points of trisection

## The ratio in which a line cuts a segment

thm: Ratio of division by a line
Write \(L_1=ax_1+by_1+c\) and \(L_2=ax_2+by_2+c\). The line divides \(AB\) in the ratio \(-L_1:L_2\).
- If \(L_1\) and \(L_2\) have opposite signs, the division is internal.
- If they have the same sign, the division is external.
end

proof: the ratio is \(-L_1:L_2\)
Let the line cut \(AB\) at \(P\) in the ratio \(k:1\). Then \(P=\left(\dfrac{kx_2+x_1}{k+1},\dfrac{ky_2+y_1}{k+1}\right)\).
\(P\) is on the line. Put it in the equation and multiply by \(k+1\): \(a(kx_2+x_1)+b(ky_2+y_1)+c(k+1)=0\).
Collect the terms with \(k\): \(k\,(ax_2+by_2+c)+(ax_1+by_1+c)=0\), that is, \(kL_2+L_1=0\).
So \(k=-\dfrac{L_1}{L_2}\). It is positive (internal division) exactly when \(L_1\) and \(L_2\) have opposite signs.
end

exq: NDA20230903089 | A line cutting a segment

## The fourth vertex of a parallelogram
The diagonals of a parallelogram \(ABCD\) bisect each other. So the midpoint of \(AC\) is the midpoint of \(BD\), which gives \(A+C=B+D\) for both coordinates:
\[D=A+C-B.\]

exq: JM20240131184 | A parallelogram and its diagonals

note: Is the order of the vertices given?
If a question only says that three points are vertices of a parallelogram, the fourth vertex can be opposite to any one of them. There are **three** answers: \(A+C-B\), \(A+B-C\) and \(B+C-A\).
end

## The area of a triangle

Three pairs of coordinates fix a triangle, so they must also fix its area. No height has to be found.

thm: Area of a triangle
\[\Delta=\frac12\left|x_1(y_2-y_3)+x_2(y_3-y_1)+x_3(y_1-y_2)\right|.\]
end

proof: the area formula
fig: l2c | A triangle with one vertex at the origin
**One vertex at the origin.** Let the others be \(P(X_1,Y_1)\), \(Q(X_2,Y_2)\) with \(OP=r_1\), \(OQ=r_2\), and let \(OP,OQ\) make the angles \(\alpha,\beta\) with the \(x\)-axis.
The area is \(\frac12r_1r_2|\sin(\beta-\alpha)|=\frac12|r_1\cos\alpha\cdot r_2\sin\beta-r_1\sin\alpha\cdot r_2\cos\beta|=\frac12|X_1Y_2-X_2Y_1|\).
**Any triangle.** Move the triangle so that the third vertex comes to the origin. Nothing changes in size, and \(X_1=x_1-x_3,\ Y_1=y_1-y_3,\ X_2=x_2-x_3,\ Y_2=y_2-y_3\).
So \(\Delta=\frac12|(x_1-x_3)(y_2-y_3)-(x_2-x_3)(y_1-y_3)|\).
Multiply out. The two terms \(x_3y_3\) cancel, and the rest is \(\frac12|x_1(y_2-y_3)+x_2(y_3-y_1)+x_3(y_1-y_2)|\).
end

trick: Look for a side parallel to an axis
If two vertices have the same \(x\) or the same \(y\), the side between them is parallel to an axis. Take it as the base. Then the area is \(\frac12\times\text{base}\times\text{height}\), and you read both from the coordinates.
end

exq: JM20210803128 | The area is given

For a polygon, take the vertices in order around the figure and add \(x_iy_{i+1}-x_{i+1}y_i\) for every side, coming back to the first vertex at the end. Half of the modulus of the sum is the area.

exn: AL-11M9-DY7-2 | Area of a quadrilateral

## Three points in one line
Three points are **collinear** exactly when the triangle they form has no area. In practice it is quicker to compare two slopes: \(A,B,C\) are collinear when the slope of \(AB\) equals the slope of \(BC\).

exq: NDA20220410081 | Collinear points with parameters

## Ratios of areas
Two triangles with the same height have areas in the ratio of their bases. This one fact answers many questions without coordinates. If \(D\) is on \(BC\), then
\[\frac{\text{area }ABD}{\text{area }ADC}=\frac{BD}{DC}.\]

fig: l2d | Two triangles with the same height

exq: JM202103162100 | A line that cuts a triangle in a given ratio of areas

The triangle formed by the midpoints of the sides has half the sides, so it has **one fourth** of the area.

exq: JM20210901273 | Midpoints of the sides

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

start: Balance a triangle on one finger
Cut any triangle out of cardboard. There is exactly one point where it balances on your fingertip. A triangle has three more points like this one: for the biggest circle inside it, for the circle through its corners, and for its heights. Can we calculate all four from the corners?
end

## The centroid
A **median** joins a vertex to the midpoint of the opposite side. The three medians meet at one point, the **centroid** \(G\), and it divides every median in the ratio \(2:1\) from the vertex.

thm: Centroid
\[G=\left(\frac{x_1+x_2+x_3}{3},\ \frac{y_1+y_2+y_3}{3}\right).\]
The triangles \(GAB\), \(GBC\), \(GCA\) have equal areas, each one third of the area of \(ABC\). The triangle formed by the midpoints of the sides has the same centroid.
end

proof: the medians meet at \(G\)
fig: l3a | The centroid \(G\)
\(D\) is the midpoint of \(BC\): \(D=\left(\dfrac{x_2+x_3}{2},\dfrac{y_2+y_3}{2}\right)\).
Take the point of \(AD\) that divides it in the ratio \(2:1\). Its \(x\)-coordinate is \(\dfrac{2\cdot\frac{x_2+x_3}{2}+x_1}{2+1}=\dfrac{x_1+x_2+x_3}{3}\), and \(y\) is found in the same way.
This result does not change when the vertices are exchanged. So the same point lies on the other two medians, and it divides them in the ratio \(2:1\) too.
**Equal areas.** \(GD=\frac13AD\), so the height of \(GBC\) on \(BC\) is one third of the height of \(ABC\). So area \(GBC=\frac13\) area \(ABC\), and the same is true for the other two.
end

exq: AIEEE200505080P95 | Centroid from one vertex and two midpoints

## The incentre {star}
The bisectors of the three angles meet at the **incentre** \(I\). It is at the same distance from all three sides, and so it is the centre of the circle that touches them from inside. Let \(a=BC\), \(b=CA\), \(c=AB\) be the lengths of the sides.

thm: Incentre
\[I=\left(\frac{ax_1+bx_2+cx_3}{a+b+c},\ \frac{ay_1+by_2+cy_3}{a+b+c}\right).\]
The coordinates of a vertex are multiplied by the length of the side **opposite** to it.
end

proof: the coordinates of \(I\)
fig: l3b | The incentre \(I\)
Let the bisector of \(A\) meet \(BC\) at \(D\). By the angle bisector theorem \(BD:DC=AB:AC=c:b\), so \(D=\dfrac{bB+cC}{b+c}\) and \(BD=\dfrac{ac}{b+c}\).
In triangle \(ABD\) the line \(BI\) bisects the angle \(B\). So \(AI:ID=AB:BD=c:\dfrac{ac}{b+c}=(b+c):a\).
The section formula on \(AD\) gives \(I=\dfrac{(b+c)D+aA}{a+b+c}=\dfrac{aA+bB+cC}{a+b+c}\).
The result is the same for each vertex, so the third bisector passes through \(I\) as well.
end

The point where the bisector of angle \(A\) meets the bisectors of the exterior angles at \(B\) and \(C\) is the **excentre** opposite to \(A\). Its formula is the same with \(-a\) in place of \(a\).

exq: JM20260402109 | Incentre from the midpoints of the sides

For a right triangle with the right angle at the origin and legs \(p,q\) along the positive axes, the inscribed circle touches both axes. So the incentre is \((r,r)\) with \(r=\frac{p+q-\sqrt{p^2+q^2}}{2}\).

## The circumcentre
The perpendicular bisectors of the sides meet at the **circumcentre** \(O\). It is at the same distance \(R\) from all three vertices. There is no short formula. Write \(OA^2=OB^2\) and \(OB^2=OC^2\). The square terms cancel, and two linear equations remain.

fig: l3c | The circumcentre \(O\)

exq: JM20230408198 | Circumcentre from the three sides

## The orthocentre
An **altitude** is the perpendicular from a vertex to the opposite side. The three altitudes meet at the **orthocentre** \(H\). Two altitudes are enough to find it.

fig: l3d | The orthocentre \(H\)

trick: Look for a right angle first
Check the slopes of the sides before you start. In a right triangle nothing has to be calculated: the **orthocentre** is the vertex with the right angle, and the **circumcentre** is the midpoint of the hypotenuse.
end

exq: JM20230415196 | Finding an orthocentre

The four points \(A,B,C,H\) are equal partners. In triangle \(HBC\), the altitude from \(B\) is perpendicular to \(HC\), so it is the line \(BA\). In the same way the altitude from \(C\) is \(CA\). These meet at \(A\). So **\(A\) is the orthocentre of triangle \(HBC\)**. If two vertices and the orthocentre are given, the third vertex is the orthocentre of the triangle formed by the three given points.

exq: JM20240406276 | Third vertex from the orthocentre

## The Euler line

The orthocentre, the centroid and the circumcentre look independent. Euler found in 1765 that they always stand in one line.

thm: Euler line
In every triangle that is not equilateral, the orthocentre \(H\), the centroid \(G\) and the circumcentre \(O\) lie on one line, and \(G\) divides \(HO\) in the ratio \(2:1\):
\[G=\frac{H+2O}{3}.\]
If the circumcentre is the origin, the orthocentre is \((x_1+x_2+x_3,\ y_1+y_2+y_3)\).
end

proof: \(H,G,O\) are in one line and \(HG=2\,GO\)
fig: l3e | The Euler line
Put the origin at the circumcentre \(O\). Then \(x_1^2+y_1^2=x_2^2+y_2^2=x_3^2+y_3^2=R^2\).
Take the point \(S(x_1+x_2+x_3,\ y_1+y_2+y_3)\). The line \(AS\) has the direction \((x_2+x_3,\ y_2+y_3)\), and \(BC\) has the direction \((x_3-x_2,\ y_3-y_2)\).
Multiply and add: \((x_3+x_2)(x_3-x_2)+(y_3+y_2)(y_3-y_2)=(x_3^2+y_3^2)-(x_2^2+y_2^2)=R^2-R^2=0\). So \(AS\perp BC\).
In the same way \(BS\perp CA\). So \(S\) lies on two altitudes: \(S\) is the orthocentre \(H\).
The coordinates of \(H\) are three times those of \(G\). So \(O,G,H\) are in one line and \(OH=3\,OG\), which means \(HG=2\,GO\).
end

exq: JM20240408163 | Using the Euler line

exq: JM20250122221 | Vertices at equal distances from the origin

## Special triangles
Look for a special triangle before you start a calculation.

- **Right triangle**: the orthocentre is the vertex of the right angle, and the circumcentre is the midpoint of the hypotenuse. So test the slopes of the sides first.
- **Isosceles triangle**: all four centres lie on the axis of symmetry.
- **Equilateral triangle**: all four centres are the same point. If this point is at a distance \(d\) from a side, then the inradius is \(d\), the circumradius is \(2d\) and the height is \(3d\).

exq: JM20260405111 | Equilateral triangle: all centres are one point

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

npown:
L1 | Find the centroid of the triangle with vertices \((1,4)\), \((-2,3)\) and \((4,-1)\). || \((1,2)\)
L2 | The centroid of a triangle is \((2,1)\) and its circumcentre is \((1,3)\). Find its orthocentre. || \((4,-3)\)
L2 | Find the circumcentre of the triangle with vertices \((1,1)\), \((5,1)\) and \((3,5)\). || \(\left(3,\frac52\right)\)
L2 | Find the orthocentre of the triangle with vertices \((0,0)\), \((4,1)\) and \((1,4)\). || \(\left(\frac85,\frac85\right)\)
end

# 4 | Locus of a Point
> Turn a condition on a moving point into an equation.
> Remove a parameter to find a locus.
> Handle rods, variable lines and moving vertices.
> Shift the origin to make an equation simpler.

start: The path of a sliding ladder
A ladder slips down a wall. A cat sits exactly in the middle of it. What curve does the cat travel on? Most people guess that the curve bends the other way. Here you learn to find such a path with certainty.
end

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

trick: Test the options with one easy position
Take one position of the moving point that is easy to find, and put its coordinates in the options. Usually only one option is left. This is also a quick check of your own answer.
end

exq: NDA20250914058 | Equal distances from two points

This line is the **perpendicular bisector** of \(AB\).

fig: l4a | The perpendicular bisector of \(AB\)

## Conditions on distances
If the ratio \(PA:PB\) is a constant different from 1, the square terms do not cancel, and the locus is a circle.

exq: JM20240406274 | A fixed ratio of distances

The point \(P\) with \(PA=2\,PB\) moves on a circle. It cuts the line \(AB\) at \((1,0)\) and \((9,0)\).

fig: l4b | The locus \(PA=2\,PB\)

If \(\angle APB=90^\circ\), then \(P\) moves on the circle with \(AB\) as diameter, without the points \(A\) and \(B\).

## A triangle with a fixed area
Let \(A\) and \(B\) be fixed, and let the area of \(PAB\) stay the same. The base \(AB\) is fixed, so the height is fixed too. The point \(P\) stays at a constant distance from the line \(AB\). The locus is a **pair of lines parallel to \(AB\)**, one on each side.

exq: JM20240405276 | A triangle with a fixed area

## A point that depends on another moving point
Often \(P\) is tied to a second moving point \(Q\). Write the coordinates of \(Q\) in terms of \(h,k\), and put them in the equation that \(Q\) satisfies.

exq: JM201901101P64 | Centroid with one moving vertex

## Rods and ladders
A rod \(AB\) of fixed length slides with \(A\) on the \(x\)-axis and \(B\) on the \(y\)-axis. Take \(A(a,0)\) and \(B(0,b)\). There are two unknowns, \(a\) and \(b\), tied by \(a^2+b^2=(\text{length})^2\).

fig: l4c | A sliding rod and its midpoint

If \(M(h,k)\) is the midpoint, then \(a=2h\) and \(b=2k\). For a rod of length \(\ell\), \(4h^2+4k^2=\ell^2\). So the midpoint moves on the circle \(x^2+y^2=\frac{\ell^2}{4}\).

exq: JM20230412194 | Midpoints of the segments between the axes

## A variable line through a fixed point
Let a variable line through a fixed point meet the axes at \(A(a,0)\) and \(B(0,b)\). Its equation is \(\frac xa+\frac yb=1\). The fixed point gives one relation between \(a\) and \(b\). Write \(a\) and \(b\) in terms of \(h,k\) and use that relation.

\(A\) and \(B\) move as the line turns about \(F\). \(P\) is the fourth vertex of the rectangle \(OAPB\).

fig: l4d | A line that turns about \(F\)

exq: JM201804080P78 | Fourth vertex of a rectangle

## Removing an angle
If the unknown is an angle, use \(\sin^2\theta+\cos^2\theta=1\). Solve for \(\sin\theta\) and \(\cos\theta\), or square and add.

exq: JM20250128109 | Square and add to remove \(t\)

note: Does the point take every position?
The algebra gives a curve, but the point may cover only a part of it. If \(h=\sin^2\theta\) and \(k=\cos^2\theta\), then \(h+k=1\), but the locus is only the segment from \((1,0)\) to \((0,1)\). Always check the range of the parameter.
end

## Shifting the origin {adv}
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

own:
L2 | \(A\) is \((2,3)\) and \(B\) is \((-4,1)\). The vertex \(C\) moves on the line \(x+2y=5\). Find the locus of the centroid of triangle \(ABC\). || \(3x+6y=11\)
L2 | A rod \(AB\) of length 6 slides with \(A\) on the \(x\)-axis and \(B\) on the \(y\)-axis. Find the locus of the point that divides \(AB\) in the ratio \(1:2\). || \(x^2+4y^2=16\)
L2 | \(A\) is \((1,1)\) and \(B\) is \((4,5)\). Find the locus of \(P\) if the area of triangle \(PAB\) is 10. || \(4x-3y=21\) and \(4x-3y=-19\)
L3 | Find the locus of the point of intersection of \(x\cos\theta+y\sin\theta=3\) and \(x\sin\theta-y\cos\theta=4\) as \(\theta\) changes. || \(x^2+y^2=25\)
L3 | A variable line through \((2,3)\) meets the axes at \(A\) and \(B\). Find the locus of the point \(P\) for which \(OAPB\) is a rectangle, where \(O\) is the origin. || \(3x+2y=xy\)
end

# 5 | Angle Between Lines
> Find the slope of a line and the angle between two lines.
> Write the lines through a point that make a given angle with a line.
> Find angles of a triangle and lines equally inclined to two lines.
> Work with a pair of lines given by one equation.

start: How steep is the ramp?
A road sign says "slope 10%": the road climbs 1 metre for every 10 metres forward. Engineers compare roads, roofs and ramps with this one number. Two such numbers are enough to find the angle between two roads.
end

## The slope of a line
The **inclination** of a line is the angle \(\theta\) that it makes with the positive direction of the \(x\)-axis, measured anticlockwise, with \(0^\circ\le\theta<180^\circ\).

def: Slope
If \(\theta\neq90^\circ\), the number \(m=\tan\theta\) is the **slope** (or gradient) of the line. The slope of a vertical line is not defined.
end

If the line passes through \((x_1,y_1)\) and \((x_2,y_2)\), the right triangle on this segment gives
\[m=\frac{y_2-y_1}{x_2-x_1}.\]

fig: l5a | Rise and run

A positive slope means that the line rises to the right. A negative slope means that it falls to the right. For \(ax+by+c=0\) with \(b\neq0\), the slope is \(-\frac ab\).

## The angle between two lines

Two lines form two angles that add up to \(180^\circ\). By the angle between two lines we mean the acute one.

thm: Angle between two lines
If \(\varphi\) is the acute angle between lines of slopes \(m_1\) and \(m_2\), then
\[\tan\varphi=\left|\frac{m_1-m_2}{1+m_1m_2}\right|.\]
- The lines are parallel when \(m_1=m_2\).
- The lines are perpendicular when \(m_1m_2=-1\), because then the denominator is zero.
end

proof: the formula for \(\tan\varphi\)
fig: l5b | The angle between two lines
Let the inclinations be \(\theta_1>\theta_2\), so \(m_1=\tan\theta_1\) and \(m_2=\tan\theta_2\).
\(\theta_1\) is an exterior angle of the triangle formed by the two lines and the \(x\)-axis. So \(\theta_1=\theta_2+\varphi\), that is, \(\varphi=\theta_1-\theta_2\).
\(\tan\varphi=\tan(\theta_1-\theta_2)=\dfrac{\tan\theta_1-\tan\theta_2}{1+\tan\theta_1\tan\theta_2}=\dfrac{m_1-m_2}{1+m_1m_2}\).
The lines form two angles, \(\varphi\) and \(180^\circ-\varphi\), whose tangents differ only in sign. The modulus gives the acute one.
end

exq: KCET20240418071 | Angle between a line and a join of two points

## Lines through a point at a given angle
Through a given point, two lines make an angle \(\alpha\) with a given line of slope \(m_1\). Their slopes come from the two signs in
\[\frac{m-m_1}{1+mm_1}=\pm\tan\alpha\ \Rightarrow\ m=\frac{m_1\pm\tan\alpha}{1\mp m_1\tan\alpha}.\]

fig: l5c | Two lines at the angle \(\alpha\)

exq: JM20210318198 | Lines at a given angle to a line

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
To find angle \(A\) of a triangle, use the slopes of \(AB\) and \(AC\). The formula with the modulus gives the acute angle between the lines. If the triangle may be obtuse at \(A\), check the sign of \((x_2-x_1)(x_3-x_1)+(y_2-y_1)(y_3-y_1)\). 
- Positive: the angle at \(A\) is acute.
- Zero: it is a right angle.
- Negative: it is obtuse.

exq: JM20240408291 | A segment that makes a given angle at the origin

## Lines equally inclined to two lines
In an isosceles triangle, the base makes equal angles with the two equal sides. Let the sides have slopes \(m_1,m_2\) and the base slope \(m\). The base turns from one side in the opposite sense to the other, so
\[\frac{m-m_1}{1+mm_1}=-\frac{m-m_2}{1+mm_2}.\]
This is a quadratic in \(m\). Its roots are the slopes of two perpendicular directions, parallel to the two angle bisectors.

exq: JM20250128206 | Third side of an isosceles triangle

## A pair of lines through the origin {adv}
Multiply the equations \(y-m_1x=0\) and \(y-m_2x=0\). One equation of the second degree now stands for both lines. The general form is
\[ax^2+2hxy+by^2=0.\]

Every term has degree 2, so the equation is called **homogeneous**.

thm: Pair of lines through the origin
For \(ax^2+2hxy+by^2=0\):
- the lines are real and different if \(h^2>ab\), and they coincide if \(h^2=ab\);
- the acute angle between them is given by \(\tan\varphi=\left|\frac{2\sqrt{h^2-ab}}{a+b}\right|\);
- they are perpendicular if \(a+b=0\);
- their angle bisectors are \(\frac{x^2-y^2}{a-b}=\frac{xy}{h}\).
end

proof: the angle and the bisectors
fig: l5d | A pair of lines and its bisectors
All terms have degree 2. Divide by \(x^2\) and put \(m=\dfrac yx\): \(bm^2+2hm+a=0\). Its roots are the slopes \(m_1,m_2\) of the lines.
So \(m_1+m_2=-\dfrac{2h}{b}\), \(m_1m_2=\dfrac ab\), and the roots are real and different when \(4h^2-4ab>0\), that is, \(h^2>ab\).
\((m_1-m_2)^2=\dfrac{4h^2}{b^2}-\dfrac{4a}{b}=\dfrac{4(h^2-ab)}{b^2}\).
\(\tan\varphi=\left|\dfrac{m_1-m_2}{1+m_1m_2}\right|=\left|\dfrac{2\sqrt{h^2-ab}/b}{(a+b)/b}\right|=\left|\dfrac{2\sqrt{h^2-ab}}{a+b}\right|\). For \(a+b=0\) the lines are perpendicular.
**Bisectors.** A bisector of inclination \(\theta\) has \(2\theta=\theta_1+\theta_2\) (or this \(\pm180^\circ\)). So \(\tan2\theta=\dfrac{m_1+m_2}{1-m_1m_2}=\dfrac{-2h/b}{1-a/b}=\dfrac{2h}{a-b}\).
A point \((x,y)\) of the bisector has \(\tan\theta=\dfrac yx\), so \(\tan2\theta=\dfrac{2xy}{x^2-y^2}\). Equate the two values: \(\dfrac{x^2-y^2}{a-b}=\dfrac{xy}{h}\).
end

trick: Do not separate the lines
Read what you need from \(ax^2+2hxy+by^2=0\):
- sum of the slopes \(=-\frac{2h}{b}\), product of the slopes \(=\frac ab\);
- the lines are perpendicular if \(a+b=0\);
- the lines are the same if \(h^2=ab\).
end

exq: JM20210725246 | Bisectors of a pair of lines

## The general equation of a pair of lines {adv}
The product of any two linear equations has the form \(ax^2+2hxy+by^2+2gx+2fy+c=0\). The opposite is not true: such an equation may also be a circle or another curve.

thm: Condition for a pair of lines
\(ax^2+2hxy+by^2+2gx+2fy+c=0\) represents a pair of lines (real or imaginary) exactly when
\[abc+2fgh-af^2-bg^2-ch^2=0.\]
The terms of degree 2 give the two directions. So the angle between the lines is the same as for \(ax^2+2hxy+by^2=0\).
end

proof: the condition \(abc+2fgh-af^2-bg^2-ch^2=0\)
Take \(a\neq0\) and read the equation as a quadratic in \(x\): \(ax^2+2(hy+g)x+(by^2+2fy+c)=0\).
\(ax=-(hy+g)\pm\sqrt{(hy+g)^2-a(by^2+2fy+c)}\). This gives two equations of the first degree exactly when the expression under the root is a perfect square in \(y\).
That expression is \((h^2-ab)y^2+2(gh-af)y+(g^2-ac)\). It is a perfect square when its discriminant is zero: \((gh-af)^2=(h^2-ab)(g^2-ac)\).
Multiply out and cancel \(g^2h^2\): \(-2afgh+a^2f^2=-ach^2-abg^2+a^2bc\).
Divide by \(a\) and collect: \(abc+2fgh-af^2-bg^2-ch^2=0\).
If \(a=0\) and \(b\neq0\), do the same with a quadratic in \(y\). If \(a=b=0\), the equation \(2hxy+2gx+2fy+c=0\) factorises exactly when \(ch=2fg\), which is the same condition.
end

exn: AL-11M9-DY16-3 | Separating the two lines

## Joining the origin to the points where a line cuts a curve {adv}
Let the line \(\ell x+my=1\) cut a curve of the second degree at \(A\) and \(B\). We want the pair of lines \(OA,OB\). Its equation must be homogeneous. Since \(\ell x+my=1\) at \(A\) and at \(B\), multiply every term of degree 1 by \((\ell x+my)\) and every constant by \((\ell x+my)^2\). The new equation is homogeneous and is still true at \(A\) and \(B\). So it is the pair \(OA,OB\). This is called **homogenisation**.

exn: BB-17-1-063 | Chords that subtend a right angle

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

own:
L2 | Find the lines through \((2,3)\) that make an angle of \(45^\circ\) with \(x-2y+4=0\). || \(3x-y=3\) and \(x+3y=11\)
L2 | Find the angle \(A\) of the triangle \(A(1,1)\), \(B(4,2)\), \(C(3,5)\). || \(45^\circ\)
L2 | Find the equation of the bisectors of the angles between the lines \(x^2-5xy+6y^2=0\). || \(x^2-2xy-y^2=0\)
L3 | The equal sides of an isosceles triangle are along \(7x-y+3=0\) and \(x+y-3=0\). The third side passes through \((1,-10)\). Find its equation. || \(x-3y-31=0\) or \(3x+y+7=0\)
L3 | The lines that join the origin to the common points of \(x+y=1\) and \(x^2+y^2=a\) are perpendicular. Find \(a\). || \(1\)
L3 | For what value of \(k\) does \(2x^2+7xy+3y^2+8x+14y+k=0\) represent two lines? || \(8\)
end

# 6 | Parallel and Perpendicular Lines
> Write lines parallel or perpendicular to a given line at sight.
> Find perpendicular bisectors and altitudes.
> Complete parallelograms, rhombuses and squares.
> Find the area between two pairs of parallel lines.

start: Railway tracks and window frames
The two rails of a track never meet, and the sides of a window frame meet at a right angle. On paper you can measure this. In an equation you can see it at once, if you know where to look.
end

## Two conditions

Two lines given by their equations may be parallel, perpendicular or neither. The coefficients tell it without a drawing.

thm: Parallel and perpendicular lines
For lines with slopes \(m_1,m_2\): parallel when \(m_1=m_2\), perpendicular when \(m_1m_2=-1\).
For \(a_1x+b_1y+c_1=0\) and \(a_2x+b_2y+c_2=0\):
- parallel when \(\frac{a_1}{a_2}=\frac{b_1}{b_2}\neq\frac{c_1}{c_2}\);
- the same line when \(\frac{a_1}{a_2}=\frac{b_1}{b_2}=\frac{c_1}{c_2}\);
- perpendicular when \(a_1a_2+b_1b_2=0\).
end

proof: the two conditions
fig: l6a | Parallel and perpendicular lines
**Parallel.** Parallel lines make the same angle with the \(x\)-axis (corresponding angles). So \(\tan\theta_1=\tan\theta_2\), that is, \(m_1=m_2\).
**Perpendicular.** The exterior angle gives \(\theta_1=90^\circ+\theta_2\). So \(m_1=\tan(90^\circ+\theta_2)=-\cot\theta_2=-\dfrac{1}{m_2}\), that is, \(m_1m_2=-1\).
**With coefficients.** The slopes are \(-\dfrac{a_1}{b_1}\) and \(-\dfrac{a_2}{b_2}\). Equal slopes mean \(\dfrac{a_1}{a_2}=\dfrac{b_1}{b_2}\).
The product \(-1\) means \(\dfrac{a_1a_2}{b_1b_2}=-1\), that is, \(a_1a_2+b_1b_2=0\).
end

The last form is safer than \(m_1m_2=-1\), because it is also true for horizontal and vertical lines.

It follows that every line parallel to \(ax+by+c=0\) is \(ax+by+k=0\), and every line perpendicular to it is \(bx-ay+k=0\). Exchange the coefficients and change one sign. The given point then fixes \(k\).

trick: Write the new line in one step
Through \((x_1,y_1)\), the line parallel to \(ax+by+c=0\) is \(ax+by=ax_1+by_1\).
The line perpendicular to it is \(bx-ay=bx_1-ay_1\).
No slope is needed, and vertical lines cause no trouble.
end

exq: KCET20230520080 | A perpendicular line through a point

exq: KCET20220616074 | Unknown coordinate

## The perpendicular bisector
The perpendicular bisector of \(AB\) passes through the midpoint of \(AB\) and is perpendicular to it. It is the line of all points equidistant from \(A\) and \(B\).

exq: JM20200904291 | Perpendicular bisector

## Parallelograms
Opposite sides of a parallelogram are parallel, and the diagonals bisect each other. So if two sides and the centre are known, everything is known: each vertex goes to the opposite vertex through the centre.

The coefficients of the four sides also give the area at once.
fig: l6b | A parallelogram and its centre

exq: JM202107272106 | Two sides and one diagonal

thm: Area of a parallelogram from its sides
The parallelogram with sides \(a_1x+b_1y+c_1=0\), \(a_1x+b_1y+d_1=0\), \(a_2x+b_2y+c_2=0\), \(a_2x+b_2y+d_2=0\) has the area
\[\left|\frac{(c_1-d_1)(c_2-d_2)}{a_1b_2-a_2b_1}\right|.\]
It is a rhombus when the two distances are equal, \(p_1=p_2\).
end

proof: the area
Let \(p_1,p_2\) be the distances between the pairs of opposite sides and \(\varphi\) the angle between adjacent sides.
The side that lies between the first pair of parallel lines has the length \(\dfrac{p_1}{\sin\varphi}\), and its height is \(p_2\). So the area is \(\dfrac{p_1p_2}{\sin\varphi}\).
\(p_1=\dfrac{|c_1-d_1|}{\sqrt{a_1^2+b_1^2}}\) and \(p_2=\dfrac{|c_2-d_2|}{\sqrt{a_2^2+b_2^2}}\).
The angle between the perpendicular directions \((a_1,b_1)\) and \((a_2,b_2)\) has \(\sin\varphi=\dfrac{|a_1b_2-a_2b_1|}{\sqrt{a_1^2+b_1^2}\sqrt{a_2^2+b_2^2}}\).
Divide: the roots cancel, and the area is \(\left|\dfrac{(c_1-d_1)(c_2-d_2)}{a_1b_2-a_2b_1}\right|\).
The two sides are \(\dfrac{p_1}{\sin\varphi}\) and \(\dfrac{p_2}{\sin\varphi}\). They are equal when \(p_1=p_2\).
end

exq: IIT200104111Q30 | Area from four sides

A line through the centre of a parallelogram (also of a rectangle, rhombus or square) divides it into two parts of **equal area**. So a line that halves the area must pass through the centre.

exq: JM20260123111 | A line that halves a rectangle

## Rhombus and square
In a rhombus the diagonals are perpendicular bisectors of each other. In a square they are also equal.

A useful tool for squares is a turn through \(90^\circ\). If the segment from \(A\) to \(B\) moves \(p\) to the right and \(q\) up, then the segment turned through \(90^\circ\) anticlockwise moves \(-q\) to the right and \(p\) up. In short, \((p,q)\to(-q,p)\). A clockwise turn gives \((q,-p)\).

fig: l6c | A turn through \(90^\circ\)

exq: JM20210804229 | Square on a given side

exq: JM201604030P71 | A rhombus and its diagonals

## Regions bounded by moduli
The equation \(|x|+|y|=a\) (with \(a>0\)) is one line in each quadrant: \(x+y=a\) in the first, \(-x+y=a\) in the second, and so on. Together they form a square with diagonals \(2a\), so its area is \(\frac12(2a)(2a)=2a^2\).

fig: l6d | The square \(|x|+|y|\le a\)

exq: JM201904101P54 | A region bounded by moduli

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

start: One line, many descriptions
You can tell a friend how to draw a line in several ways: "through these two points", "start here and climb at this angle", "cut the walls at these heights". Each description gives its own form of the same equation. Choosing the right one saves half of the work.
end

## One line, many forms
A line is fixed by two facts: two points, or a point and a direction, or two intercepts. Each pair of facts has its own form of the equation. All of them give the same line in the end.

Every line has an equation of the first degree, \(ax+by+c=0\), and every such equation (with \(a,b\) not both zero) is a line. This is the **general form**.

## Point, slope and two points

The slope between any two points of a line is the same. This one fact gives all forms of this section.

thm: Point-slope, two-point and slope-intercept forms
- Point-slope: \(y-y_1=m(x-x_1)\).
- Two-point: \(y-y_1=\frac{y_2-y_1}{x_2-x_1}(x-x_1)\).
- Slope-intercept: \(y=mx+c\), where \(c\) is the intercept on the \(y\)-axis.
- Vertical line: \(x=x_1\). Horizontal line: \(y=y_1\).
end

proof: the three forms
Let \((x,y)\) be any other point of the line. The slope of the join of \((x_1,y_1)\) and \((x,y)\) is again \(m\): \(\dfrac{y-y_1}{x-x_1}=m\).
Multiply by \(x-x_1\): \(y-y_1=m(x-x_1)\). This also holds at \((x_1,y_1)\) itself.
If two points are given, \(m=\dfrac{y_2-y_1}{x_2-x_1}\). Put it in the first form.
If the line cuts the \(y\)-axis at \((0,c)\), the first form gives \(y-c=m(x-0)\), that is, \(y=mx+c\).
end

exq: JM201404060P74 | Slope from a median

## The intercept form

Here the line is given by the two points where it meets the axes.

thm: Intercept form
\[\frac xa+\frac yb=1.\]
Here \(a\) and \(b\) may be negative. The triangle that the line forms with the axes has the area \(\frac12|ab|\). For the line \(px+qy+r=0\), this area is \(\frac{r^2}{2|pq|}\).
end

proof: \(\dfrac xa+\dfrac yb=1\)
fig: l7a | The intercepts \(a\) and \(b\)
The line passes through \(A(a,0)\) and \(B(0,b)\) with \(a,b\neq0\). Its slope is \(\dfrac{b-0}{0-a}=-\dfrac ba\).
Point-slope form at \(A\): \(y=-\dfrac ba(x-a)\).
Divide by \(b\): \(\dfrac yb=-\dfrac xa+1\), that is, \(\dfrac xa+\dfrac yb=1\).
\(OAB\) is a right triangle with legs \(|a|,|b|\), so its area is \(\frac12|ab|\). For \(px+qy+r=0\), \(a=-\dfrac rp\) and \(b=-\dfrac rq\), so the area is \(\dfrac{r^2}{2|pq|}\).
end

If \(P(h,k)\) is the midpoint of the part of the line between the axes, then \(a=2h\) and \(b=2k\), and the line is
\[\frac xh+\frac yk=2.\]

trick: A point that divides the part between the axes
Let \(P(h,k)\) divide \(AB\) in the ratio \(m:n\), with \(A\) on the \(x\)-axis and \(B\) on the \(y\)-axis. Then
\[A=\left(\frac{(m+n)h}{n},\,0\right),\qquad B=\left(0,\,\frac{(m+n)k}{m}\right).\]
If \(P\) is the midpoint, the intercepts are simply \(2h\) and \(2k\).
end

exq: JM201901122P59 | Part between the axes bisected at a point

exq: AIEEE200405230P96 | Intercepts with a given sum

note: Equal intercepts
- "Equal intercepts": take \(a=b\), so the line is \(x+y=a\).
- "Intercepts equal in magnitude": take \(x-y=a\) as well.

A line through the origin has both intercepts zero, and it must be checked separately. The intercept form cannot show it.
end

## The normal form

Here the line is fixed by its perpendicular from the origin: its length \(p\) and its angle \(\alpha\) with the positive \(x\)-axis, \(0\le\alpha<360^\circ\).

thm: Normal form
\[x\cos\alpha+y\sin\alpha=p,\qquad p>0.\]
To change \(ax+by+c=0\) to this form, take the constant to the right side, make it positive, and divide by \(\sqrt{a^2+b^2}\).
end

proof: \(x\cos\alpha+y\sin\alpha=p\)
fig: l7b | The normal form
Draw \(ON\) perpendicular to the line, with \(ON=p>0\), and let \(ON\) make the angle \(\alpha\) with the positive \(x\)-axis.
In the right triangle \(ONA\), \(OA\cos\alpha=p\), so \(OA=\dfrac{p}{\cos\alpha}\).
In the right triangle \(ONB\), the angle at \(O\) is \(90^\circ-\alpha\), so \(OB=\dfrac{p}{\sin\alpha}\).
Intercept form: \(\dfrac{x\cos\alpha}{p}+\dfrac{y\sin\alpha}{p}=1\), that is, \(x\cos\alpha+y\sin\alpha=p\).
If \(\cos\alpha\) or \(\sin\alpha\) is zero, the line is vertical or horizontal, and the formula gives \(x=\pm p\) or \(y=\pm p\), which is right.
end

exq: NDA20250914061 | Writing the normal form

exq: JM20230130120 | From the perpendicular and an area

## The distance form

Start at a point of the line and walk along it. Where are you after \(r\) units?

thm: Distance form (parametric form)
\[\frac{x-x_1}{\cos\theta}=\frac{y-y_1}{\sin\theta}=r,\qquad\text{so}\quad (x,y)=(x_1+r\cos\theta,\ y_1+r\sin\theta).\]
\(|r|\) is the distance of \((x,y)\) from \(P\). Points on opposite sides of \(P\) have values of \(r\) with opposite signs.
end

proof: the point at distance \(r\)
fig: l7c | A move of length \(r\) along a line
Let \(Q(x,y)\) be the point of the line at distance \(r\) from \(P(x_1,y_1)\), in the direction of the angle \(\theta\).
In the right triangle with hypotenuse \(PQ=r\), the horizontal leg is \(x-x_1=r\cos\theta\) and the vertical leg is \(y-y_1=r\sin\theta\).
Divide: \(\dfrac{x-x_1}{\cos\theta}=\dfrac{y-y_1}{\sin\theta}=r\).
For a point on the other side of \(P\) both differences change sign, so \(r\) becomes negative.
end

Use this form whenever a question speaks of a distance **measured along a line** or "parallel to a line". It gives the distance without finding the point of intersection.

exq: JM20240131276 | Distance measured along a direction

exq: JM20220725183 | Direction from a distance

## Turning a line about one of its points
When a line turns about a point \(P\), the point \(P\) stays and the inclination changes. Add the angle for an anticlockwise turn and subtract it for a clockwise turn.

exq: JM20240130108 | A line that turns about a point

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

start: The shortest way to the road
You stand in a field and want to reach a straight road with the fewest steps. You walk straight towards it, at a right angle. How many steps are they? The equation of the road and your position are enough to tell.
end

## The distance of a point from a line
The distance of a point \(P\) from a line is the length of the perpendicular \(PN\). It is the shortest of all distances from \(P\) to points of the line.

thm: Distance of a point from a line
\[d=\frac{|ax_1+by_1+c|}{\sqrt{a^2+b^2}}.\]
The distance of the origin is \(\frac{|c|}{\sqrt{a^2+b^2}}\).
end

proof: the distance formula
fig: l9a | The perpendicular \(PN\)
The perpendicular to \(ax+by+c=0\) has the direction \((a,b)\), because the slopes \(-\dfrac ab\) and \(\dfrac ba\) have the product \(-1\).
By the distance form, the point at distance \(r\) from \(P\) in this direction is \(\left(x_1+\dfrac{ar}{\sqrt{a^2+b^2}},\ y_1+\dfrac{br}{\sqrt{a^2+b^2}}\right)\).
This point is the foot \(N\) when it lies on the line: \(ax_1+by_1+c+r\,\dfrac{a^2+b^2}{\sqrt{a^2+b^2}}=0\).
So \(r=-\dfrac{ax_1+by_1+c}{\sqrt{a^2+b^2}}\), and the distance is \(d=|r|\).
**Why it is the shortest:** for any other point \(Q\) of the line, \(PQ\) is the hypotenuse of the right triangle \(PNQ\), so \(PQ>PN\).
end

trick: Know these numbers
\(\sqrt{a^2+b^2}\) is a whole number for \((3,4)\to5\), \((5,12)\to13\), \((8,15)\to17\) and \((7,24)\to25\). Questions use these pairs again and again.
end

exq: JM20240129280 | Distance of a point from a line

Let a line have intercepts \(a\) and \(b\). Its distance \(p\) from the origin satisfies \(p=\frac{1}{\sqrt{\frac{1}{a^2}+\frac{1}{b^2}}}\), so
\[\frac{1}{p^2}=\frac1{a^2}+\frac1{b^2}.\]

## The distance between parallel lines

thm: Distance between parallel lines
The distance between \(ax+by+c_1=0\) and \(ax+by+c_2=0\) is
\[d=\frac{|c_1-c_2|}{\sqrt{a^2+b^2}}.\]
end

proof: the distance between parallel lines
Take any point \((x_1,y_1)\) of the first line. Then \(ax_1+by_1=-c_1\).
Its distance from the second line is \(\dfrac{|ax_1+by_1+c_2|}{\sqrt{a^2+b^2}}=\dfrac{|c_2-c_1|}{\sqrt{a^2+b^2}}\).
This does not depend on the point that we chose, as it should be for parallel lines.
end

note: Make the coefficients equal first
The formula needs the **same** \(a\) and \(b\) in both equations. For \(3x-4y+7=0\) and \(6x-8y-6=0\), first divide the second by 2.
end

exq: AIEEE201004250P85 | Distance between parallel lines

The lines at a distance \(d\) from \(ax+by+c=0\) are \(ax+by+c\pm d\sqrt{a^2+b^2}=0\), one on each side.

exq: JM201904102P103 | Lines at a given distance from the origin

## Lines through a point at a given distance from another point
Let a line through \(P\) turn about \(P\). How far can it be from a point \(O\)? In the figure, \(OPN\) is a right triangle with hypotenuse \(OP\), so \(ON\le OP\).

thm: The farthest line through a point
Among all lines through \(P\), the one farthest from \(O\) is perpendicular to \(OP\), and its distance is \(OP\). So the number of lines through \(P\) at a distance \(d>0\) from \(O\) is two if \(d<OP\), one if \(d=OP\) and none if \(d>OP\).
end

proof: the farthest line
fig: l9b | A line that turns about \(P\)
Let a line through \(P\) be given and let \(N\) be the foot of the perpendicular from \(O\) to it.
If \(N\neq P\), triangle \(ONP\) has a right angle at \(N\), and \(OP\) is its hypotenuse. So \(ON<OP\).
If \(N=P\), then \(ON=OP\). This is the line perpendicular to \(OP\), and there is only one.
For \(d<OP\), the circle with centre \(O\) and radius \(d\) has two tangents through \(P\): these are the two lines. For \(d>OP\) there is none.
end

exn: BB-17-1-009 | How many lines of a family?

exn: BB-17-1-060 | Two lines at a given distance

## On which side of a line is a point?

Put the point in the left side of \(L\equiv ax+by+c=0\) and call the result \(L_P\). It is zero only for points of the line. Its sign tells the side.

thm: Position of two points
\(P\) and \(Q\) are on the same side of the line \(L=0\) when \(L_P\) and \(L_Q\) have the same sign, and on opposite sides when the signs are opposite. In particular, \(P\) is on the origin side when \(L_P\) has the same sign as \(c\).
If \(b>0\), then \(L_P>0\) means that \(P\) is **above** the line.
end

proof: the sign of \(L\)
fig: l9c | The sign of \(L\) on each side
Let \(L_P=ax_1+by_1+c\) and \(L_Q=ax_2+by_2+c\). The line divides \(PQ\) in the ratio \(-L_P:L_Q\) (lecture 1).
If the signs are opposite, the ratio is positive: the line cuts the segment \(PQ\) between \(P\) and \(Q\), so the points are on opposite sides.
If the signs are the same, the line does not cut the segment, so they are on the same side.
At the origin \(L=c\). So \(P\) is on the origin side when \(L_P\) and \(c\) have the same sign.
For \(b>0\), \(L_P>0\) means \(y_1>-\dfrac{ax_1+c}{b}\): \(P\) is higher than the point of the line with the same \(x\).
end

A point is **inside a triangle** when, for each side, it lies on the same side of it as the opposite vertex. A sketch often decides the signs at once.
exq: JM20250124215 | A point inside a triangle

Points \((a,2)\) move on the line \(y=2\). They are inside the triangle between \(Q\) and \(R\).

fig: l9d | Points of the line \(y=2\) and the triangle

exq: JM20210804112 | A point inside a triangle

## Points of a line at a given distance from another line
Take a general point of the first line with one parameter. The modulus gives two answers.

exn: BB-17-1-039 | Two points on a line

## Equilateral triangles
In an equilateral triangle of side \(s\) the height is \(\frac{\sqrt3}{2}s\). So if a vertex and the opposite side are given, the distance \(d\) between them is the height, and
\[s=\frac{2d}{\sqrt3},\qquad \text{area}=\frac{d^2}{\sqrt3}.\]

exq: JM20220626192 | Area from a vertex and a side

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

own:
L2 | Find the distance between the parallel lines \(8x+15y=10\) and \(16x+30y+14=0\). || \(1\)
end

# 10 | Foot, Image and Reflection
> Find the foot of a perpendicular and the image of a point in one line of work.
> Reflect points, lines and rays of light.
> Find shortest paths with a mirror.
> Find the least area or intercept sum of a line through a fixed point.
> Follow a point through reflections, shifts and turns.

start: Where does the ball hit the cushion?
On a carrom board you want to hit a coin after one bounce from the wall. The trick of good players: aim at the **mirror image** of the coin behind the wall. The same idea explains mirrors, echoes and the shortest path that touches a river.
end

## The foot of the perpendicular

The **image** \(P'\) of \(P\) is as far behind the mirror as \(P\) is in front of it. So \(N\) is the midpoint of \(PP'\), and the move from \(P\) to \(P'\) is twice the move from \(P\) to \(N\).

thm: Foot and image
\[\text{Foot: }\ \frac{h-x_1}{a}=\frac{k-y_1}{b}=-\frac{ax_1+by_1+c}{a^2+b^2},\]
\[\text{Image: }\ \frac{h-x_1}{a}=\frac{k-y_1}{b}=-\frac{2(ax_1+by_1+c)}{a^2+b^2}.\]
end

proof: the foot and the image
fig: l10a | The foot \(N\) and the image \(P'\)
Let \(N(h,k)\) be the foot. \(PN\) has the direction \((a,b)\), so \(h=x_1+a\lambda\) and \(k=y_1+b\lambda\) for some number \(\lambda\).
\(N\) is on the line: \(a(x_1+a\lambda)+b(y_1+b\lambda)+c=0\), so \(\lambda=-\dfrac{ax_1+by_1+c}{a^2+b^2}\).
So \(\dfrac{h-x_1}{a}=\dfrac{k-y_1}{b}=\lambda\), which is the first formula.
The mirror is the perpendicular bisector of \(PP'\), so \(PP'=2\,PN\) in the same direction. Take \(2\lambda\) in place of \(\lambda\) for the image.
end

trick: One formula for the foot and for the image
\[\frac{x-x_1}{a}=\frac{y-y_1}{b}=-k\cdot\frac{ax_1+by_1+c}{a^2+b^2}\]
Take \(k=1\) for the **foot** and \(k=2\) for the **image**, because the foot is half way to the image.
end

exq: JM20210225139 | Image of a point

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

fig: l10b | Reflection of a ray

So join the image \(P'\) to the point \(Q\) that the reflected ray reaches. The line \(P'Q\) cuts the mirror at the point of reflection \(A\).

exq: JM20240409172 | Reflection at the \(x\)-axis
exq: JM202301291100 | A reflected ray

For a ray that meets the \(x\)-axis, the reflected ray has the opposite slope and passes through the same point of the axis. So for the \(x\)-axis simply change \(y\) to \(-y\) in the equation.

## Shortest path and greatest difference

Two villages lie on the same side of a river. Where should one pump stand so that the two pipes together are as short as possible? In mathematics: \(P\) and \(Q\) are on the same side of a line, and \(A\) moves on the line.

thm: Least sum and greatest difference
For two points \(P,Q\) on the **same side** of a line and \(A\) on the line:
- \(PA+AQ\) is least when \(A\) is on \(P'Q\), and the least value is \(P'Q\);
- \(|PA-AQ|\) is greatest when \(A\) is on the line \(PQ\), and the greatest value is \(PQ\) (if \(PQ\) is not parallel to the line).
If the points are on opposite sides, the two methods change places.
end

proof: the least sum and the greatest difference
fig: l10c | The shortest path by a mirror
**Least sum.** Let \(P'\) be the image of \(P\) in the line. Every point \(A\) of the line has \(PA=P'A\).
So \(PA+AQ=P'A+AQ\ge P'Q\), because the straight way is the shortest. Equality holds when \(A\) is on the segment \(P'Q\).
**Greatest difference.** In triangle \(PAQ\) the difference of two sides is less than the third: \(|PA-AQ|<PQ\).
Equality holds only when \(P,Q,A\) are in one line with \(A\) outside the segment \(PQ\). This is the point where the line \(PQ\) meets the given line.
end

exq: JM20210901274 | Shortest path that touches the \(x\)-axis

## A line through a fixed point: least area and least sum
Let a line through a fixed point \(F(h,k)\), \(h,k>0\), cut the positive axes at \(A(a,0)\) and \(B(0,b)\). Then \(\frac ha+\frac kb=1\).

thm: Line through \((h,k)\) that cuts the positive axes
- Least area of triangle \(OAB\): \(2hk\), for the line \(\frac xh+\frac yk=2\).
- Least value of \(OA+OB\): \(\left(\sqrt h+\sqrt k\right)^2\), with \(a=h+\sqrt{hk}\) and \(b=k+\sqrt{hk}\).
end

proof: the two least values
fig: l10d | The smallest triangle \(OAB\)
**Area.** The positive numbers \(\dfrac ha\) and \(\dfrac kb\) have the sum 1. By AM \(\ge\) GM, \(\dfrac12\ge\sqrt{\dfrac{hk}{ab}}\).
So \(ab\ge4hk\) and the area \(\frac12ab\ge2hk\). Equality holds when \(\dfrac ha=\dfrac kb=\dfrac12\), that is, \(a=2h,\ b=2k\): \(F\) is the midpoint of \(AB\).
**Sum.** \(a+b=(a+b)\left(\dfrac ha+\dfrac kb\right)=h+k+\dfrac{hb}{a}+\dfrac{ka}{b}\ge h+k+2\sqrt{hk}=\left(\sqrt h+\sqrt k\right)^2\).
Equality holds when \(\dfrac{hb}{a}=\dfrac{ka}{b}\), that is, \(\dfrac ba=\sqrt{\dfrac kh}\). Then \(a=h+\dfrac{ka}{b}=h+\sqrt{hk}\) and \(b=k+\sqrt{hk}\).
end

exq: JM20240409171 | Least area with the axes

note: The two lines are different
The line of least area is not the line of least intercept sum. Through \((1,4)\), for example, they are \(4x+y=8\) and \(2x+y=6\).
end

## A chain of transformations
A question may move a point several times. Work step by step, in the given order.

- **Translation** by \(p\) to the right and \(q\) up: \((x,y)\to(x+p,\ y+q)\).
- **Reflection** in a line: use the image.
- **Rotation** about the origin through the angle \(\theta\) anticlockwise: \((x,y)\to(x\cos\theta-y\sin\theta,\ x\sin\theta+y\cos\theta)\).

The rotation formula comes from polar form. If \(x=r\cos\alpha\) and \(y=r\sin\alpha\), the new point is \((r\cos(\alpha+\theta),\ r\sin(\alpha+\theta))\). A turn through \(90^\circ\) gives \((-y,x)\).

exq: JM202107272105 | Three steps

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

start: Three roads, one junction
Town planners like three roads to meet in one junction. If the roads are given by equations, how do you check this without a map? And how do you describe all roads through a junction you have not even located?
end

## All lines through the intersection of two lines {star}

Two lines fix a point \(P\). Infinitely many other lines pass through \(P\), and one short equation describes them all.

thm: Family of lines
Every line through the intersection of \(L_1=0\) and \(L_2=0\), except \(L_2=0\) itself, is
\[L_1+\lambda L_2=0\]
for one value of \(\lambda\). One more condition fixes \(\lambda\).
end

proof: \(L_1+\lambda L_2=0\) gives these lines
fig: l13a | A family of lines through \(P\)
Let \(L_1=0\) and \(L_2=0\) meet at \(P\). The equation \(L_1+\lambda L_2=0\) is of the first degree, so it is a line.
At \(P\) both \(L_1\) and \(L_2\) are zero. So \(P\) lies on this line for every \(\lambda\).
Conversely, take a line through \(P\) other than \(L_2=0\), and a second point \(Q\) on it. Then \(L_2(Q)\neq0\), and \(\lambda=-\dfrac{L_1(Q)}{L_2(Q)}\) makes the equation true at \(Q\) as well.
The two lines share \(P\) and \(Q\), so they are the same line.
end

The advantage is that you do not have to find \(P\).

exq: AIEEE200505080P97 | A line of the family parallel to an axis

## Three concurrent lines
Three lines are **concurrent** if they pass through one point. Find the intersection of the two easiest lines and put it in the third.

thm: Condition for concurrency
If the lines \(a_ix+b_iy+c_i=0\) \((i=1,2,3)\) are concurrent, then
\[\begin{vmatrix}a_1&b_1&c_1\\a_2&b_2&c_2\\a_3&b_3&c_3\end{vmatrix}=0.\]
end

proof: the determinant is zero
Let \((p,q)\) be the common point. Then \(a_ip+b_iq+c_i=0\) for \(i=1,2,3\).
Change the third column: add \(p\) times the first column and \(q\) times the second column. The determinant does not change.
The third column becomes \(a_ip+b_iq+c_i=0\) in every row. A determinant with a zero column is zero.
end

note: The determinant can be zero without a common point
The determinant is also zero when all three lines are parallel, or when two of them are the same line. So check that at least two of the lines really meet at one point.
end

exq: JM201404121P18 | Three concurrent lines

Three different lines form **no triangle** in exactly these cases: they are concurrent, or at least two of them are parallel. A question that asks for all values of a parameter for which no triangle is formed needs all the cases.

ex: Lines that do not form a triangle
For which values of \(k\) do \(x+y=4\), \(x-y=2\) and \(2x+ky=9\) not form a triangle?
sol:
Concurrent: the first two meet at \((3,1)\), so \(6+k=9\) and \(k=3\).
Parallel to the first: \(\frac21=\frac k1\), so \(k=2\).
Parallel to the second: \(\frac21=\frac{k}{-1}\), so \(k=-2\).
So \(k=3,\ 2\) or \(-2\).
end

## Finding the fixed point of a family {star}
Suppose the coefficients of a line are not fixed but are tied by one linear relation. Then all these lines pass through one fixed point. There are two ways to see it.

**A relation between \(a,b,c\).** Compare the relation with \(ax+by+c=0\), after making the coefficient of \(c\) equal to 1.

trick: Read the fixed point from the relation
If \(pa+qb+rc=0\) for all lines \(ax+by+c=0\) of the family, divide by \(r\):
\[a\cdot\frac pr+b\cdot\frac qr+c=0.\]
So every line passes through \(\left(\frac pr,\frac qr\right)\).
end

exq: NDA20210418059 | Coefficients in A.P.

**A parameter in the equation.** Collect the terms with the parameter and the terms without it. The line then has the form \(L_1+\lambda L_2=0\), and the fixed point is the intersection of \(L_1=0\) and \(L_2=0\).

exq: JM20210224188 | A condition on the intercepts gives a fixed point

## The bisectors of the angles between two lines {star}

Two roads cross. All points that are equally far from both roads form two new lines.

thm: Angle bisectors
The bisectors of the angles between \(a_1x+b_1y+c_1=0\) and \(a_2x+b_2y+c_2=0\) are
\[\frac{a_1x+b_1y+c_1}{\sqrt{a_1^2+b_1^2}}=\pm\frac{a_2x+b_2y+c_2}{\sqrt{a_2^2+b_2^2}}.\]
They are perpendicular to each other.
end

proof: the two bisectors
fig: l13b | The two angle bisectors
A point \(P(x,y)\) is on a bisector exactly when its distances from the two lines are equal: if \(M,N\) are the feet of the perpendiculars and \(O\) is the intersection, the right triangles \(OMP\) and \(ONP\) have the same hypotenuse and \(PM=PN\), so their angles at \(O\) are equal.
Write the distances: \(\dfrac{|a_1x+b_1y+c_1|}{\sqrt{a_1^2+b_1^2}}=\dfrac{|a_2x+b_2y+c_2|}{\sqrt{a_2^2+b_2^2}}\).
\(|u|=|v|\) means \(u=\pm v\). The two signs give the two bisectors.
**Perpendicular:** the two angles at \(O\) add up to \(180^\circ\), so their halves add up to \(90^\circ\).
end

Now we must know which sign gives which bisector. First write both equations with **positive constants** \(c_1,c_2\).

- **The angle that contains the origin.** At the origin both left sides are positive. Inside this angle they keep the same sign, so equal distances mean equal values. The \(+\) sign gives the bisector of the angle that contains the origin.
- **The acute angle.** Calculate \(a_1a_2+b_1b_2\). If it is positive, the origin lies in the obtuse angle, so \(+\) gives the obtuse bisector and \(-\) the acute one. If it is negative, \(+\) gives the acute bisector.

The reason for the second rule is this. With \(c_1,c_2>0\), the directions \((a_1,b_1)\) and \((a_2,b_2)\) both point from the lines towards the side of the origin. The angle between these two perpendiculars and the angle of the lines that contains the origin add up to \(180^\circ\). So a positive product means an acute angle between the perpendiculars and an obtuse angle around the origin.

exn: AL-11M9-DY15-1 | Naming the two bisectors

## The bisector of an angle of a triangle {star}
The internal bisector of angle \(A\) meets \(BC\) at a point \(D\) with \(BD:DC=AB:AC\). Find \(D\) by the section formula and join it to \(A\).

exq: JM20260124112 | Internal bisector from three vertices

trick: Add the unit vectors
Divide \(AB\) and \(AC\) by their lengths and add. The sum points along the internal bisector of the angle \(A\). If \(AB=(3,4)\) and \(AC=(5,12)\), then \(\left(\frac35,\frac45\right)+\left(\frac{5}{13},\frac{12}{13}\right)=\left(\frac{64}{65},\frac{112}{65}\right)\), so the slope of the bisector is \(\frac74\).
end

## A bisector is a mirror
The two sides of an angle are images of each other in its bisector. So if a bisector through \(B\) is known, the image of \(A\) in it lies on the line \(BC\). This is the key to questions that give bisectors and ask for a side.

The image of \(A\) in the bisector of \(B\), and its image in the bisector of \(C\), both lie on \(BC\).

fig: l13c | Images of \(A\) in two bisectors

exq: JM20240129183 | A bisector as a mirror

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

own:
L2 | Through which fixed point do all the lines \((1+2k)x+(1-k)y=5+k\) pass? || \((2,3)\)
L2 | The lines \(x+2y-5=0\), \(3x-y-1=0\) and \(kx+3y-4=0\) are concurrent. Find \(k\). || \(-2\)
L3 | Find the internal bisector of the angle \(A\) of the triangle \(A(1,1)\), \(B(4,5)\), \(C(6,13)\). || \(7x-4y-3=0\)
L3 | In triangle \(ABC\), \(A\) is \((3,-1)\). The internal bisectors of the angles \(B\) and \(C\) are \(x=0\) and \(y=x\). Find the side \(BC\). || \(2x-y+5=0\)
L2 | Find the line through the intersection of \(2x+3y=5\) and \(x-y=0\) that is perpendicular to \(3x-4y=7\). || \(4x+3y=7\)
L2 | If \(3a+2b+4c=0\), through which fixed point does the line \(ax+by+c=0\) always pass? || \(\left(\frac34,\frac12\right)\)
L2 | Find the bisectors of the angles between \(3x-4y+7=0\) and \(12x+5y-2=0\). || \(21x+77y-101=0\) and \(11x-3y+9=0\)
end
