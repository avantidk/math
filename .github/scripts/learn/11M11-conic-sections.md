about:
The parabola, the ellipse and the hyperbola have one definition: the distance from a fixed point (the focus) is \(e\) times the distance from a fixed line (the directrix). Only the value of \(e\) makes the difference.
So this long chapter is really one story told three times. Learn the parabola with care. For the ellipse and the hyperbola the same questions come back (focus, chord, tangent, normal), and most formulas change only in a sign.
end
need:
- The chapters Straight Lines and Circle, above all the condition of tangency "distance \(=\) radius"
- Completing the square; sum and product of the roots of a quadratic equation
- \(\sin^2\theta+\cos^2\theta=1\) and \(\sec^2\theta-\tan^2\theta=1\) for the parametric points
- Simple derivatives, for the slope of a tangent
end
part: 1-5 | Parabola | Vertex, focus and directrix first, then chords, tangents and normals. Learn to work with the point \((at^2,2at)\).
part: 6-9 | Ellipse | The same steps once more with two foci: eccentricity, focal distances, chords, tangents.
part: 10-12 | Hyperbola | Compare every result with the ellipse. New here: the asymptotes and \(xy=c^2\).
part: 13-16 | All conics together | Common tangents, two conics in one question, greatest and least values, and locus. This is where JEE joins several lectures.

# 2 | Parabola: Vertex, Focus and Directrix
> Know what a conic is and how the eccentricity decides its type.
> Derive the standard equation of a parabola and read all its parts.
> Work with parabolas that are shifted, turned, or in any position.
> Use the focal distance and the parametric point.

## What is a conic?
Cut a double cone with a plane. The curve you get is a circle, an ellipse, a parabola or a hyperbola. All of them except the circle also have one simple description in the plane.

def: Conic
Take a fixed point \(S\) (the **focus**) and a fixed line not through \(S\) (the **directrix**). A point \(P\) moves so that
\[\frac{\text{distance of }P\text{ from }S}{\text{distance of }P\text{ from the directrix}}=e,\]
where \(e\) is a positive constant called the **eccentricity**. The path of \(P\) is a conic.
- \(e=1\): parabola
- \(0<e<1\): ellipse
- \(e>1\): hyperbola
end

fig: l2a | One focus and one directrix, three values of \(e\): ellipse (\(e=\frac12\)), parabola (\(e=1\)) and one branch of a hyperbola (\(e=2\)).

If you square this condition, you always get an equation of the second degree in \(x\) and \(y\). So the general equation \(ax^2+2hxy+by^2+2gx+2fy+c=0\) can be any conic.

thm: Which conic is it?
Let \(\Delta=abc+2fgh-af^2-bg^2-ch^2\). If \(\Delta=0\), the equation is a pair of lines. If \(\Delta\ne0\), look at the terms of degree 2:
- \(h^2=ab\): parabola (the terms of degree 2 form a perfect square);
- \(h^2<ab\): ellipse, or a circle if also \(a=b\) and \(h=0\) (it may have no real points);
- \(h^2>ab\): hyperbola.
end

exq: JM20250407103 | Points from focus and directrix

## The standard parabola
Choose the axes so that the equation is as simple as possible. Put the focus at \(S(a,0)\) and take \(x=-a\) as the directrix, with \(a>0\). For a point \(P(x,y)\) with \(PM\) perpendicular to the directrix, \(SP=PM\) means
\[(x-a)^2+y^2=(x+a)^2.\]
The squares \(x^2\) and \(a^2\) cancel, and \(y^2=4ax\) is left.

fig: l2b | The parabola \(y^2=4ax\): \(SP=PM\) for every point \(P\).

def: Parts of the parabola \(y^2=4ax\)
- **Axis:** the line through the focus perpendicular to the directrix. Here it is \(y=0\). The curve is symmetric about it.
- **Vertex:** the point where the curve meets its axis. Here it is \((0,0)\). It is midway between the focus and the directrix.
- **Latus rectum:** the chord through the focus perpendicular to the axis. Its ends are \((a,2a)\) and \((a,-2a)\), and its length is \(4a\).
- **Tangent at the vertex:** the line \(x=0\), perpendicular to the axis.
- **Focal distance** of \(P(x,y)\): \(SP=PM=x+a\).
end

The other three standard positions come from this one by a turn (\(a>0\) in each):

- \(y^2=4ax\) opens to the right: focus \((a,0)\), directrix \(x=-a\);
- \(y^2=-4ax\) opens to the left: focus \((-a,0)\), directrix \(x=a\);
- \(x^2=4ay\) opens upwards: focus \((0,a)\), directrix \(y=-a\);
- \(x^2=-4ay\) opens downwards: focus \((0,-a)\), directrix \(y=a\).

The variable that is **not** squared gives the direction of the axis.

exq: NDA20240421064 | A focal distance

## Shifted parabolas
If the vertex is \((h,k)\) and the axis is parallel to the \(x\)-axis, replace \(x\) by \(x-h\) and \(y\) by \(y-k\):
\[(y-k)^2=4a(x-h).\]
Its focus is \((h+a,k)\) and its directrix is \(x=h-a\). In the same way \((x-h)^2=4a(y-k)\) has the focus \((h,k+a)\) and the directrix \(y=k-a\).

To find the parts, complete the square of the variable that is squared. Then compare with the standard form.

fig: l2c | The parabola \((y-2)^2=8(x-2)\) with the vertex \((2,2)\), the focus \((4,2)\) and the directrix \(x=0\).

trick: Read the direction in two looks
First look: the variable that is **not** squared gives the direction of the axis. Second look: the sign of its coefficient (written on the other side of the square) tells the side to which the curve opens. The size of this coefficient is the latus rectum.
end

exq: IIT200104111Q14 | Completing the square

ex: A quadratic graph
Find the focus and the directrix of \(y=x^2-6x+11\).
sol:
\(y=(x-3)^2+2\), so \((x-3)^2=y-2\).
\(4a=1\), so \(a=\frac14\). The vertex is \((3,2)\) and the curve opens upwards.
Focus \(\left(3,\frac94\right)\), directrix \(y=\frac74\).
end

## A parabola in any position
Look at \(y^2=4ax\) again. Here \(|y|\) is the distance of \(P\) from the axis, and \(x\) is its distance from the tangent at the vertex. These two distances do not depend on the coordinate axes. So the rule is true in every position.

thm: The rule for every parabola
\[(\text{distance from the axis})^2=(\text{latus rectum})\times(\text{distance from the tangent at the vertex}).\]
- The vertex is midway between the focus and the foot of the perpendicular from the focus to the directrix.
- Latus rectum \(=2\times\)(distance from focus to directrix) \(=4\times\)(distance from vertex to focus).
end

exq: IIT200604090Q10 | Vertex and focus are given

fig: l2d | The parabola \((x-y)^2=16(x+y-2)\) with its axis and directrix. \(V\) is midway between \(S\) and the directrix.

ex: Reading a turned parabola
Find the axis, the vertex and the latus rectum of \((4x-3y)^2=50(3x+4y-10)\).
sol:
The lines \(4x-3y=0\) and \(3x+4y-10=0\) are perpendicular. So they are the axis and the tangent at the vertex.
Divide by 25 to get distances: \(\left(\frac{4x-3y}{5}\right)^2=10\cdot\frac{3x+4y-10}{5}\).
The latus rectum is 10.
The two lines meet at the vertex \(\left(\frac65,\frac85\right)\).
end

note: The two lines must be perpendicular
You can read the axis and the tangent at the vertex only when the line inside the square and the line on the right side are perpendicular. If they are not, add a constant \(\lambda\) inside the square, and choose \(\lambda\) so that they become perpendicular.
end

## Inside or outside, and the parametric point
Let \(S_1=y_1^2-4ax_1\). The point \((x_1,y_1)\) is outside the parabola \(y^2=4ax\) if \(S_1>0\), on it if \(S_1=0\), and inside it (on the side of the focus) if \(S_1<0\).

Every point of \(y^2=4ax\) can be written as \((at^2,\ 2at)\) with one real number \(t\), because \((2at)^2=4a\cdot at^2\). We call it "the point \(t\)". One letter instead of two makes most proofs short. The focal distance of the point \(t\) is \(a(1+t^2)\).

ex: A point inside
For which values of \(k\) is the point \((k,2k)\) inside the parabola \(y^2=8x\)?
sol:
\(S_1=4k^2-8k<0\).
\(4k(k-2)<0\), so \(0<k<2\).
end

sum:
- Conic: \(SP=e\cdot PM\). Parabola \(e=1\), ellipse \(e<1\), hyperbola \(e>1\).
- \(y^2=4ax\): vertex \((0,0)\), focus \((a,0)\), directrix \(x=-a\), latus rectum \(4a\).
- Focal distance of \((x,y)\) on \(y^2=4ax\) is \(x+a\); of the point \(t\) it is \(a(1+t^2)\).
- Shifted: complete the square and compare with \((y-k)^2=4a(x-h)\).
- Any position: \((\text{distance from axis})^2=\text{latus rectum}\times(\text{distance from tangent at vertex})\).
end

pyq: JM20260124204 JM20250124212 JM20220628289

try:
Find the focus of \(x^2=-12y\). || \((0,-3)\)
Find the vertex of \(y^2+6y-4x+1=0\). || \((-2,-3)\)
The focus of a parabola is \((2,3)\) and its directrix is \(3x+4y-3=0\). Find its latus rectum. || 6
Find the equation of the parabola with vertex \((0,0)\) and focus \((0,2)\). || \(x^2=8y\)
Which conic is \(x^2+4xy+y^2-2x+1=0\)? || A hyperbola (\(\Delta=-4\ne0\) and \(h^2=4>ab=1\))
end

# 3 | Parabola: Focal Chord
> Find one end of a focal chord from the other end.
> Find the length of a focal chord in three ways.
> Use the relation between the two parts of a focal chord.
> Know which circles touch the directrix and the tangent at the vertex.

## The condition for a focal chord
A chord that passes through the focus is a **focal chord**. Let its ends be \(P(at_1^2,2at_1)\) and \(Q(at_2^2,2at_2)\) on \(y^2=4ax\).

The slope of \(PQ\) is \(\frac{2a(t_1-t_2)}{a(t_1^2-t_2^2)}=\frac{2}{t_1+t_2}\). So the chord is \(y-2at_1=\frac{2}{t_1+t_2}(x-at_1^2)\), which becomes
\[2x-(t_1+t_2)y+2at_1t_2=0.\]
It passes through \(S(a,0)\) when \(2a+2at_1t_2=0\).

thm: Ends of a focal chord
\[t_1t_2=-1.\]
If one end is \((at^2,2at)\), the other end is \(\left(\frac{a}{t^2},-\frac{2a}{t}\right)\). So the product of the \(x\)-coordinates is \(a^2\) and the product of the \(y\)-coordinates is \(-4a^2\).
end

fig: l3a | A focal chord \(PQ\) and the feet \(M,N\) on the directrix. \(SP=PM\) and \(SQ=QN\).

exq: JM201904091P57 | Length from one end

## The length of a focal chord
The length is \(SP+SQ=(at^2+a)+\left(\frac{a}{t^2}+a\right)\). This is a perfect square.

Now let the chord make the angle \(\theta\) with the axis. Its slope is \(\frac{2}{t-\frac1t}=\tan\theta\), so \(t-\frac1t=2\cot\theta\). Then \(\left(t+\frac1t\right)^2=\left(t-\frac1t\right)^2+4=4\cot^2\theta+4=4\operatorname{cosec}^2\theta\).

The distance of the chord from the vertex is \(p=a\sin\theta\), because \(OS=a\).

thm: Length of a focal chord
\[PQ=a\left(t+\frac1t\right)^2=4a\operatorname{cosec}^2\theta=\frac{4a^3}{p^2},\]
where \(\theta\) is the angle with the axis and \(p\) is the distance from the vertex. The shortest focal chord is the latus rectum, with the length \(4a\).
end

ex: The angle is given
A focal chord of \(y^2=12x\) makes the angle \(30^\circ\) with the axis. Find its length.
sol:
\(4a=12\) and \(\operatorname{cosec}^230^\circ=4\).
Length \(=12\cdot4=48\).
end

exq: JM20240404171 | The length is given

exq: JM20220630164 | Area with the vertex

## The two parts of a focal chord
\(SP=a(1+t^2)\) and \(SQ=a\left(1+\frac1{t^2}\right)=\frac{a(1+t^2)}{t^2}\). So
\[\frac1{SP}+\frac1{SQ}=\frac{1}{a(1+t^2)}+\frac{t^2}{a(1+t^2)}=\frac1a.\]

thm: The two parts
\[\frac1{SP}+\frac1{SQ}=\frac1a.\]
In words: half of the latus rectum, \(2a\), is the harmonic mean of \(SP\) and \(SQ\).
end

trick: Latus rectum from the two parts
If a focal chord is divided by the focus into parts \(p\) and \(q\), then
\[\text{latus rectum}=4a=\frac{4pq}{p+q}.\]
You need neither the equation nor the slope.
end

exq: JM20250402204 | The ratio of the two parts

## Circles on a focal chord and on a focal distance
Let \(M\) and \(N\) be the feet of the perpendiculars from \(P\) and \(Q\) to the directrix. The midpoint \(C\) of \(PQ\) has the distance \(\frac{PM+QN}{2}=\frac{SP+SQ}{2}=\frac{PQ}{2}\) from the directrix. This is the radius of the circle on \(PQ\) as diameter. So this circle **touches the directrix**.

fig: l3b | The circle on a focal chord as diameter touches the directrix.

Now take the circle on \(SP\) as diameter. Its centre has the \(x\)-coordinate \(\frac{at^2+a}{2}\), and its radius is \(\frac{SP}{2}=\frac{a+at^2}{2}\). The two are equal. So this circle **touches the tangent at the vertex**.

fig: l3c | The circle on the focal distance \(SP\) as diameter touches the tangent at the vertex.

thm: Circles and the right angle at the focus
- The circle on a focal chord as diameter touches the directrix.
- The circle on a focal distance as diameter touches the tangent at the vertex.
- If \(M,N\) are the feet of the perpendiculars from the ends of a focal chord to the directrix, then \(\angle MSN=90^\circ\).
end

For the last part: \(M\) is \((-a,2at)\) and \(N\) is \(\left(-a,-\frac{2a}{t}\right)\). The slopes of \(SM\) and \(SN\) are \(-t\) and \(\frac1t\), and their product is \(-1\).

exq: JM20250129222 | Circle on a focal chord

trick: Shift first
The results \(t_1t_2=-1\) and \(PQ=4a\operatorname{cosec}^2\theta\) are for the standard position. For \((y-k)^2=4a(x-h)\) put \(X=x-h\), \(Y=y-k\), work with \(Y^2=4aX\), and go back at the end. Lengths, angles and areas do not change.
end

sum:
- Focal chord: \(t_1t_2=-1\). Ends \((at^2,2at)\) and \(\left(\frac a{t^2},-\frac{2a}t\right)\).
- Length \(a\left(t+\frac1t\right)^2=4a\operatorname{cosec}^2\theta=\frac{4a^3}{p^2}\).
- \(\frac1{SP}+\frac1{SQ}=\frac1a\).
- Circle on a focal chord: touches the directrix. Circle on \(SP\): touches the tangent at the vertex.
end

pyq: JM20260121207 JM20250122219 JM20240405179

try:
One end of a focal chord of \(y^2=16x\) is \((1,4)\). Find the other end. || \((16,-16)\)
Find the length of the shortest focal chord of \(y^2=20x\). || 20
A focal chord of \(y^2=4x\) makes \(60^\circ\) with the axis. Find its length. || \(\frac{16}{3}\)
\(PQ\) is a focal chord of \(y^2=12x\) and \(SP=4\). Find \(SQ\). || 12
A focal chord of \(y^2=8x\) has the length 16. How far is it from the vertex? || \(\sqrt2\)
end

own:
L2 | Find the length of the focal chord of \(y^2=8x\) with slope 1. || \(16\)
L2 | One end of a focal chord of \(y^2=12x\) is \((12,12)\). Find the length of the chord. || \(\frac{75}4\)
end

# 4 | Parabola: Chords
> Find where a line meets a parabola and how long the chord is.
> Use the chord joining two points \(t_1\) and \(t_2\).
> Know the fixed point of chords that make a right angle at the vertex.
> Write the chord with a given midpoint in one step.

## A line and a parabola
Put \(y=mx+c\) in \(y^2=4ax\):
\[m^2x^2+2(mc-2a)x+c^2=0.\]
This is a quadratic in \(x\) (if \(m\ne0\)). Its discriminant is \(16a(a-mc)\).

- \(a>mc\): the line cuts the parabola in two points.
- \(a=mc\): the line touches the parabola.
- \(a<mc\): the line does not meet the parabola.

If \(m=0\), the line is parallel to the axis and meets the parabola in exactly one point. It is **not** a tangent.

It is often shorter to remove \(x\) and to work with the ordinates, because \(x=\frac{y^2}{4a}\).

trick: The length of a chord in one step
The line \(y=mx+c\) cuts \(y^2=4ax\) in a chord of length
\[\frac{4}{m^2}\sqrt{a(1+m^2)(a-mc)}.\]
If \(a-mc=0\), the length is 0: the line is a tangent.
end

exq: JM201901102P77 | Length of a chord

## The chord joining two points
We found the chord joining \(t_1\) and \(t_2\) in the last lecture:

thm: Chord joining \(t_1\) and \(t_2\)
\[2x-(t_1+t_2)y+2at_1t_2=0.\]
- Its slope is \(\frac{2}{t_1+t_2}\).
- It cuts the axis at \((-at_1t_2,\ 0)\).
- Its length is \(a|t_1-t_2|\sqrt{(t_1+t_2)^2+4}\).
end

The second point is very useful. If a chord cuts the axis at \((c,0)\), then \(t_1t_2=-\frac ca\). So for **all** chords through \((c,0)\) the product of the ordinates is \(4a^2t_1t_2=-4ac\), and the product of the abscissas is \(c^2\). For \(c=a\) this is the focal chord.

ex: Chords through a point of the axis
A chord of \(y^2=8x\) passes through \((3,0)\). One end is \(\left(\frac92,6\right)\). Find the other end.
sol:
\(a=2\) and \(c=3\), so \(y_1y_2=-4ac=-24\).
\(6y_2=-24\), so \(y_2=-4\) and \(x_2=\frac{16}{8}=2\).
The other end is \((2,-4)\).
end

## A right angle at the vertex
Let \(OP\perp OQ\), where \(O\) is the vertex. The slopes of \(OP\) and \(OQ\) are \(\frac{2at_1}{at_1^2}=\frac2{t_1}\) and \(\frac2{t_2}\). Their product is \(-1\), so \(t_1t_2=-4\). Then the chord cuts the axis at \((4a,0)\), whatever its slope is.

thm: Chords that make \(90^\circ\) at the vertex
\(OP\perp OQ\) exactly when \(t_1t_2=-4\). All such chords pass through the fixed point \((4a,0)\).
end

fig: l4a | Two chords that make a right angle at the vertex. Both pass through \((4a,0)\).

exq: JM20250123115 | The angle at the vertex

You can also join the vertex to the ends by homogenisation, as in Straight Lines. This works for every angle.

## The chord with a given midpoint
Let \(M(h,k)\) be the midpoint of the chord with the ends \((x_1,y_1)\) and \((x_2,y_2)\). Subtract \(y_2^2=4ax_2\) from \(y_1^2=4ax_1\):
\[(y_1-y_2)(y_1+y_2)=4a(x_1-x_2).\]
Because \(y_1+y_2=2k\), the slope of the chord is \(\frac{2a}{k}\).

So the chord is \(y-k=\frac{2a}{k}(x-h)\), that is, \(ky-2a(x+h)=k^2-4ah\). The left side is written \(T\) and the right side is \(S_1\).

thm: Chord with the midpoint \((h,k)\)
\[T=S_1:\qquad ky-2a(x+h)=k^2-4ah,\qquad\text{slope}=\frac{2a}{k}.\]
The point \((h,k)\) must be inside the parabola.
end

The slope does not depend on \(h\). So parallel chords of slope \(m\) all have midpoints with \(k=\frac{2a}{m}\). These midpoints lie on a line parallel to the axis, called a **diameter** of the parabola.

fig: l4b | The midpoints of parallel chords lie on a line parallel to the axis.

exq: JA20170000111M11Q07 | Midpoint of a chord

ex: Midpoints of parallel chords
Find the locus of the midpoints of the chords of \(y^2=12x\) that are parallel to \(y=3x\).
sol:
\(a=3\) and \(m=3\).
\(k=\frac{2a}{m}=2\), so the locus is \(y=2\) (its part inside the parabola).
end

## Triangles inscribed in a parabola
For three points \(t_1,t_2,t_3\) of \(y^2=4ax\) the determinant formula for the area gives

thm: Area of an inscribed triangle
\[\text{Area}=a^2\,|(t_1-t_2)(t_2-t_3)(t_3-t_1)|=\frac{1}{8a}|(y_1-y_2)(y_2-y_3)(y_3-y_1)|.\]
end

ex: Area from the parameters
Find the area of the triangle with the vertices \((0,0),(1,2),(9,6)\), which are points of \(y^2=4x\).
sol:
\(a=1\) and \(t=0,1,3\).
Area \(=|(0-1)(1-3)(3-0)|=6\).
end

exq: JM20200902297 | Equilateral triangle at the vertex

fig: l4c | For \(y^2=4ax\) the side of this triangle is \(8\sqrt3\,a\).

note: Midpoint outside the parabola
\(T=S_1\) gives a line for every point \((h,k)\). But if \((h,k)\) is outside the parabola, this line does not cut the parabola at all. Check \(S_1<0\) first.
end

sum:
- Chord \(t_1t_2\): \(2x-(t_1+t_2)y+2at_1t_2=0\), slope \(\frac2{t_1+t_2}\).
- All chords through \((c,0)\): \(y_1y_2=-4ac\), \(x_1x_2=c^2\).
- Right angle at the vertex: \(t_1t_2=-4\), the chord passes through \((4a,0)\).
- Midpoint \((h,k)\): \(T=S_1\), slope \(\frac{2a}k\).
- Equilateral triangle at the vertex: side \(8\sqrt3\,a\).
end

pyq: JM20260122117 JM20240404293 JM20260128217

try:
Find the length of the chord \(y=2x-4\) of \(y^2=4x\). || \(3\sqrt5\)
Find the chord of \(y^2=12x\) with the midpoint \((3,2)\). || \(3x-y=7\)
Chords of \(y^2=16x\) make a right angle at the vertex. Through which fixed point do they pass? || \((16,0)\)
Find the slope of the chord of \(y^2=4x\) that joins \(t=1\) and \(t=3\). || \(\frac12\)
Find the side of the equilateral triangle inscribed in \(y^2=4x\) with one corner at the vertex. || \(8\sqrt3\)
end

own:
L2 | Find the length of the chord that the line \(y=x-3\) cuts from \(y^2=4x\). || \(8\sqrt2\)
L2 | The line \(y=2x+c\), \(c\ne0\), cuts \(y^2=12x\) at \(P\) and \(Q\) so that \(\angle POQ=90^\circ\), where \(O\) is the origin. Find \(c\). || \(-24\)
L3 | An equilateral triangle is inscribed in \(y^2=8x\) with one corner at the vertex. Find its area. || \(192\sqrt3\)
end

# 5 | Parabola: Tangents
tag: star
> Write a tangent from its slope, its point of contact, or the parameter.
> Find the tangents from a point, the angle between them, and the chord of contact.
> Use the main properties: feet of perpendiculars, the directrix, reflection.

## Three forms of the tangent
**Slope form.** In the last lecture we saw that \(y=mx+c\) touches \(y^2=4ax\) exactly when \(a=mc\). So \(c=\frac am\), and the double root gives the point of contact.

**Point form.** Differentiate \(y^2=4ax\): \(\frac{dy}{dx}=\frac{2a}{y}\). The tangent at \((x_1,y_1)\) is \(y-y_1=\frac{2a}{y_1}(x-x_1)\). Use \(y_1^2=4ax_1\) and you get \(yy_1=2a(x+x_1)\).

**Parametric form.** Put \(x_1=at^2\), \(y_1=2at\) in the point form.

thm: Tangents to \(y^2=4ax\)
- Slope \(m\): \(y=mx+\frac am\), contact at \(\left(\frac a{m^2},\frac{2a}m\right)\), \(m\ne0\).
- At \((x_1,y_1)\): \(yy_1=2a(x+x_1)\), written \(T=0\).
- At the point \(t\): \(ty=x+at^2\), slope \(\frac1t\).
- The tangents at \(t_1\) and \(t_2\) meet at \(\left(at_1t_2,\ a(t_1+t_2)\right)\).
end

To write \(T\) for any conic, change \(x^2\to xx_1\), \(y^2\to yy_1\), \(2x\to x+x_1\), \(2y\to y+y_1\), \(2xy\to xy_1+x_1y\).

exq: JM20210225141 | A given slope

exq: JM20240405277 | A shifted parabola

For \(x^2=4ay\) the slope form is different. Put \(y=mx+c\) in \(x^2=4ay\): \(x^2-4amx-4ac=0\). Equal roots give \(c=-am^2\). So the tangent of slope \(m\) to \(x^2=4ay\) is \(y=mx-am^2\).

ex: Tangents to an upward parabola
Find the tangents from \((2,-1)\) to \(x^2=12y\).
sol:
\(a=3\). The tangent \(y=mx-3m^2\) passes through \((2,-1)\): \(-1=2m-3m^2\).
\(3m^2-2m-1=0\), so \(m=1\) or \(m=-\frac13\).
The tangents are \(y=x-3\) and \(x+3y+1=0\).
end

## Tangents from a point
Let \(P(h,k)\) be outside \(y^2=4ax\). The tangent \(y=mx+\frac am\) passes through \(P\) when
\[hm^2-km+a=0.\]
This quadratic gives the two slopes. Without solving it you know \(m_1+m_2=\frac kh\) and \(m_1m_2=\frac ah\).

trick: G.M. and A.M.
Let the tangents at \((x_1,y_1)\) and \((x_2,y_2)\) of \(y^2=4ax\) meet at \(P\). The \(x\)-coordinate of \(P\) has the square \(x_1x_2\) and its \(y\)-coordinate is \(\frac{y_1+y_2}{2}\). This is quick when the points of contact are given.
end

exq: JM201404121P26 | Angle between two tangents

If the tangents from \(P\) are perpendicular, then \(\frac ah=-1\), so \(h=-a\). This is the directrix. The tangents at the ends of a focal chord have \(t_1t_2=-1\), so they meet at a point with \(x=at_1t_2=-a\).

thm: Perpendicular tangents
These statements are the same:
- the tangents at \(P\) and \(Q\) are perpendicular;
- they meet on the directrix;
- \(PQ\) is a focal chord.
end

fig: l5a | The tangents at the ends of a focal chord meet at a right angle on the directrix.

exq: JM201904122P54 | Where the tangents meet

## The chord of contact
Let the tangents from \(P(h,k)\) touch the parabola at \(A\) and \(B\). The tangent at \(A(x_1,y_1)\) is \(yy_1=2a(x+x_1)\), and it passes through \(P\): \(ky_1=2a(h+x_1)\). So \(A\) is on the line \(ky=2a(x+h)\). The same is true for \(B\). So this line is \(AB\).

thm: Chord of contact and pair of tangents from \((h,k)\)
- Chord of contact: \(T=0\), that is, \(ky=2a(x+h)\).
- Pair of tangents: \(T^2=SS_1\), with \(S=y^2-4ax\) and \(S_1=k^2-4ah\).
end

The equation \(T=0\) is the tangent if the point is on the curve, and the chord of contact if it is outside.

fig: l5b | The chord of contact \(AB\) of the point \(P\).

exq: JM201804152P70 | Area with the chord of contact

## Properties of the tangent
Let the tangent at \(P(at^2,2at)\) meet the axis at \(T\) and the tangent at the vertex at \(Y\). From \(ty=x+at^2\) we get \(T(-at^2,0)\) and \(Y(0,at)\).

fig: l5c | \(ST=SP\), and the foot \(Y\) of the perpendicular from \(S\) is on the tangent at the vertex.

1. \(ST=a+at^2=SP\). So triangle \(SPT\) is isosceles, and the tangent makes equal angles with \(SP\) and with the axis.
2. \(Y\) is the midpoint of \(PT\), so \(SY\perp PT\). The foot of the perpendicular from the focus to any tangent is on the tangent at the vertex.
3. The image of the focus in any tangent is on the directrix. It is the point \(M\), the foot of the perpendicular from \(P\) to the directrix.
4. The part of a tangent between the point of contact and the directrix makes \(90^\circ\) at the focus.

**Reflection property.** By (1), a ray that comes parallel to the axis is reflected to the focus. This is why the mirrors of telescopes and headlights are parabolic.

fig: l5d | Rays parallel to the axis are reflected to the focus.

ex: The tangent at the vertex is given
The tangent \(y=x+3\) touches the parabola \(y^2=4ax\). Find the focus with the foot of the perpendicular, not with the formula.
sol:
The tangent meets the tangent at the vertex, \(x=0\), at \(Y(0,3)\).
\(SY\) is perpendicular to \(y=x+3\), so \(SY\) is \(y=-x+3\). It meets the axis at \(S(3,0)\).
The parabola is \(y^2=12x\). Check: \(\frac am=\frac31=3\).
end

For three tangents of a parabola these two facts are also asked: the circle through the three corners of the triangle they form passes through the **focus**, and its orthocentre is on the **directrix**. The area of this triangle is half the area of the triangle formed by the three points of contact.

note: Slope form loses nothing here, but watch the axis
Every tangent of \(y^2=4ax\) except the tangent at the vertex \(x=0\) has a slope. If your quadratic in \(m\) has become linear (\(h=0\)), the second tangent is \(x=0\).
end

sum:
- Slope form \(y=mx+\frac am\); at \(t\): \(ty=x+at^2\); at \((x_1,y_1)\): \(T=0\).
- For \(x^2=4ay\): \(y=mx-am^2\).
- Tangents at \(t_1,t_2\) meet at \((at_1t_2,a(t_1+t_2))\).
- Tangents from \((h,k)\): \(hm^2-km+a=0\). Chord of contact \(T=0\).
- Perpendicular tangents meet on the directrix; the feet of perpendiculars from the focus are on the tangent at the vertex.
end

pyq: JA20260517202 JA20240000211M11Q07 JM20220624173

try:
The line \(y=3x+k\) touches \(y^2=24x\). Find \(k\). || 2
Find the tangent to \(y^2=12x\) at \((3,6)\). || \(y=x+3\)
Where do the tangents to \(y^2=4x\) at \(t=1\) and \(t=3\) meet? || \((3,4)\)
Find the slopes of the tangents from \((1,3)\) to \(y^2=8x\). || 1 and 2
Find the angle between the tangents from \((-3,5)\) to \(y^2=12x\). || \(90^\circ\)
end

# 6 | Parabola: Normals
tag: adv
> Write a normal from the parameter or from its slope.
> Find where a normal meets the parabola again.
> Find the normals through a given point and how many there are.

## The equation of a normal
The **normal** at a point of a curve is the line through this point perpendicular to the tangent. At the point \(t\) of \(y^2=4ax\) the tangent has the slope \(\frac1t\). So the normal has the slope \(-t\):
\[y-2at=-t(x-at^2)\quad\text{or}\quad y+tx=2at+at^3.\]
Now write \(m\) for the slope, so \(t=-m\).

thm: Normals to \(y^2=4ax\)
- At the point \(t\): \(y+tx=2at+at^3\), slope \(-t\).
- Slope \(m\): \(y=mx-2am-am^3\), foot \((am^2,-2am)\).
- At \((x_1,y_1)\): \(y-y_1=-\frac{y_1}{2a}(x-x_1)\).
end

exq: JM201304231P28 | Normals at the ends of the latus rectum

exq: IIT200004111Q02 | Normal with a given slope

## The normal and the axis
Let the normal at \(P(at^2,2at)\) meet the axis at \(G\). Put \(y=0\): \(x=2a+at^2\). So \(SG=a+at^2=SP\).

Together with \(ST=SP\) from the last lecture, \(S\) is the centre of a circle through \(P\), \(T\) and \(G\). If \(N\) is the foot of the perpendicular from \(P\) to the axis, then \(NG=2a\) for **every** point \(P\). This length is called the **subnormal**.

fig: l6a | \(ST=SP=SG\), and the subnormal \(NG\) is always \(2a\).

exq: JM201804080P80 | Tangent, normal and axis

## Where the normal meets the parabola again
Let the normal at \(t_1\) meet the parabola again at \(t_2\). The chord joining \(t_1\) and \(t_2\) has the slope \(\frac2{t_1+t_2}\). This must be \(-t_1\):

thm: Normal chord
\[t_2=-t_1-\frac2{t_1}.\]
So \(|t_2|=|t_1|+\frac{2}{|t_1|}\ge2\sqrt2\).
end

fig: l6b | The normal at \(t_1\) meets the parabola again at \(t_2=-t_1-\frac2{t_1}\).

exq: JM20210901276 | Length of a normal chord

exq: JM201604101P76 | Where the normal meets the curve again

If the normals at \(t_1\) and \(t_2\) meet **on the parabola** at \(t_3\), then both satisfy \(t^2+t\,t_3+2=0\). So \(t_1t_2=2\) and \(t_3=-(t_1+t_2)\).

## How many normals pass through a point?
The normal \(y=mx-2am-am^3\) passes through \((h,k)\) when
\[am^3+(2a-h)m+k=0.\]
This is a cubic. So through a point there are at most three normals, and at least one. There is no term in \(m^2\), so \(m_1+m_2+m_3=0\).

thm: Three normals from \((h,k)\)
Let the feet be \(P_1,P_2,P_3\) (the **conormal points**), with slopes \(m_1,m_2,m_3\).
- \(m_1+m_2+m_3=0,\quad m_1m_2+m_2m_3+m_3m_1=\frac{2a-h}{a},\quad m_1m_2m_3=-\frac ka\).
- The sum of the ordinates of the feet is 0, so the centroid of \(P_1P_2P_3\) is on the axis.
- From a point \((h,0)\) of the axis there are three different normals exactly when \(h>2a\).
- From \((h,k)\) there are three different normals exactly when \(27ak^2<4(h-2a)^3\).
end

For a point \((h,0)\) the cubic is \(m\left(am^2+2a-h\right)=0\). One root is \(m=0\) (the axis itself). The two others are real and different from 0 only if \(h>2a\).

trick: Look at \(h\) first
If \(h\le2a\), only one normal can be drawn from \((h,k)\) to \(y^2=4ax\). Three different normals need \(h>2a\). And if there are three, the ordinates of their feet have the sum 0.
end

exq: IIT201104102Q51 | Normals through a point

fig: l6c | From the point \(A\) three normals can be drawn. Their feet have ordinates with the sum 0.

exq: IIT200604090Q37 | Three normals from a point of the axis

note: \(t\) and \(m\) have opposite signs
The slope of the normal at \(t\) is \(-t\), not \(\frac1t\) and not \(t\). In the slope form the foot is \((am^2,-2am)\) with a minus sign. If you forget it, you get the mirror image of the foot.
end

sum:
- Normal at \(t\): \(y+tx=2at+at^3\). Slope form: \(y=mx-2am-am^3\), foot \((am^2,-2am)\).
- \(SG=SP=ST\); the subnormal is \(2a\).
- The normal meets the parabola again at \(t_2=-t_1-\frac2{t_1}\).
- Normals at \(t_1,t_2\) meet on the parabola: \(t_1t_2=2\).
- Normals from \((h,k)\): \(am^3+(2a-h)m+k=0\), sum of slopes 0.
end

pyq: JA20230000111M11Q07 JM20210720183 JM20210316149

try:
Find the normal to \(y^2=4x\) at \((4,4)\). || \(2x+y=12\)
The line \(y=x+c\) is a normal to \(y^2=8x\). Find \(c\). || \(-6\)
The normal at \(t=2\) meets the parabola again at which value of \(t\)? || \(-3\)
How many normals can be drawn from \((1,0)\) to \(y^2=4x\)? || 1
Find the subnormal of \(y^2=10x\). || 5
end

own:
L2 | Find the normal of slope \(-2\) to \(y^2=8x\) and its foot. || \(y=-2x+24\), foot \((8,8)\)
L2 | The normal to \(y^2=12x\) at \((3,6)\) meets the parabola again at \(Q\). Find \(Q\). || \((27,-18)\)
L2 | The tangent and the normal at a point \(P\) of \(y^2=12x\) meet the axis at \(T\) and \(G\), and \(TG=20\). Find the \(x\)-coordinate of \(P\). || \(7\)
L3 | A normal chord of \(y^2=4ax\) makes a right angle at the vertex. Find its slope. || \(\pm\sqrt2\)
L3 | Find the feet of the normals from \((15,12)\) to \(y^2=4x\). || \((1,-2)\), \((9,-6)\) and \((16,8)\)
L3 | Find all normals from \((3,0)\) to \(y^2=4x\). || \(y=0\), \(y=x-3\) and \(y=-x+3\)
L2 | Find the length of the normal chord of \(y^2=4x\) at \((1,2)\). || \(8\sqrt2\)
L2 | The normal at a point \(P\) of \(y^2=8x\) has the slope \(-\frac12\). Find \(P\). || \(\left(\frac12,2\right)\)
end

# 7 | Ellipse: Eccentricity and Foci
> Derive the standard equation of an ellipse from focus and directrix.
> Find eccentricity, foci, directrices and latus rectum in any standard position.
> Handle shifted ellipses and find an ellipse from given facts.

## The standard ellipse
An ellipse is a conic with \(0<e<1\). Put the focus at \(S(ae,0)\) and take the line \(x=\frac ae\) as the directrix. The condition \(SP=e\cdot PM\) gives
\[(x-ae)^2+y^2=e^2\left(\frac ae-x\right)^2=(a-ex)^2.\]
The terms \(-2aex\) cancel, and \(x^2(1-e^2)+y^2=a^2(1-e^2)\) is left. Divide by the right side and write \(b^2\) for \(a^2(1-e^2)\).

thm: Standard ellipse
\[\frac{x^2}{a^2}+\frac{y^2}{b^2}=1,\qquad b^2=a^2(1-e^2),\qquad e=\sqrt{1-\frac{b^2}{a^2}}\qquad(a>b>0).\]
end

The equation has only even powers of \(x\) and \(y\). So the curve is symmetric about both axes. This means that there is a second focus \(S'(-ae,0)\) with the directrix \(x=-\frac ae\).

fig: l7a | The ellipse \(\frac{x^2}{a^2}+\frac{y^2}{b^2}=1\) with its foci and directrices.

def: Parts of the ellipse (\(a>b\))
- **Centre** \((0,0)\), **vertices** \((\pm a,0)\).
- **Major axis:** length \(2a\). **Minor axis:** length \(2b\), with the ends \((0,\pm b)\).
- **Foci** \((\pm ae,0)\). The distance between them is \(2ae\), and \((ae)^2=a^2-b^2\).
- **Directrices** \(x=\pm\frac ae\). The distance between them is \(\frac{2a}e\).
- **Latus rectum:** the chord through a focus perpendicular to the major axis. Its ends are \(\left(\pm ae,\pm\frac{b^2}a\right)\) and its length is \(\frac{2b^2}a\).
end

To find the latus rectum, put \(x=ae\) in the equation: \(\frac{y^2}{b^2}=1-e^2=\frac{b^2}{a^2}\), so \(y=\pm\frac{b^2}a\).

In the right triangle with the corners centre, focus and end \(B\) of the minor axis, the legs are \(ae\) and \(b\). So the hypotenuse is \(SB=a\).

exq: KCET20190429086 | Eccentricity from the equation

## What the eccentricity says
\(e\) measures how flat the ellipse is. If \(e\) is near 0, then \(b\) is near \(a\), the foci are close to the centre, and the ellipse is almost a circle. If \(e\) is near 1, the ellipse is long and thin. The circle is the limit \(e=0\); it has no directrix.

fig: l7b | The same major axis with \(e=0.3\), \(e=0.7\) and \(e=0.95\).

trick: Divide the latus rectum by the major axis
\[\frac{\text{latus rectum}}{\text{major axis}}=\frac{2b^2/a}{2a}=\frac{b^2}{a^2}=1-e^2.\]
So a question that gives a relation between these two lengths gives \(e\) in one line.
end

exq: NDA20240421065 | Eccentricity from an angle

exq: JM201504111P17 | Eccentricity from the latus rectum

## When the major axis is vertical
If the number under \(y^2\) is larger, the foci are on the \(y\)-axis. All formulas stay the same, but \(a\) and \(b\) change places. For \(\frac{x^2}{a^2}+\frac{y^2}{b^2}=1\) with \(b>a\):

- \(a^2=b^2(1-e^2)\), foci \((0,\pm be)\), directrices \(y=\pm\frac be\);
- latus rectum \(\frac{2a^2}b\).

It is safe to remember: \(e^2=1-\frac{\text{smaller}}{\text{larger}}\), and the latus rectum is \(\frac{2\cdot\text{smaller}}{\sqrt{\text{larger}}}\), where "smaller" and "larger" are the two numbers under \(x^2\) and \(y^2\).

fig: l7c | The ellipse \(\frac{x^2}9+\frac{y^2}{16}=1\) has its foci on the \(y\)-axis.

exq: JM20260402110 | A vertical major axis

note: Look before you use a formula
Many mistakes come from \(e^2=1-\frac{b^2}{a^2}\) with \(b>a\). It would give a negative number. First compare the two denominators.
end

## Shifted ellipses
If the centre is \((h,k)\), the equation is \(\frac{(x-h)^2}{a^2}+\frac{(y-k)^2}{b^2}=1\). Complete both squares, then move all points by \((h,k)\).

exq: JM202207271101 | Completing two squares

## Finding an ellipse
The standard ellipse has two unknowns, \(a^2\) and \(b^2\), so you need two facts. If two points are given, write the ellipse as \(Ax^2+By^2=1\). Then the equations are linear.

exq: JM201704091P79 | Two points are given

exq: JM20260408220 | Which axis is the major axis?

sum:
- \(b^2=a^2(1-e^2)\), \(ae=\sqrt{a^2-b^2}\) for \(a>b\).
- Foci \((\pm ae,0)\), directrices \(x=\pm\frac ae\), latus rectum \(\frac{2b^2}a\).
- Always compare the denominators first; the foci are on the longer axis.
- The distance from a focus to an end of the minor axis is \(a\).
- Shifted ellipse: complete both squares.
end

pyq: JM20260128219 JM20250404104 JM20250402216

try:
Find the eccentricity of \(\frac{x^2}{25}+\frac{y^2}{16}=1\). || \(\frac35\)
Find the latus rectum of \(3x^2+4y^2=48\). || 6
Find the foci of \(25x^2+9y^2=225\). || \((0,\pm4)\)
Find the ellipse with foci \((\pm3,0)\) and \(e=\frac12\). || \(\frac{x^2}{36}+\frac{y^2}{27}=1\)
Find the centre of \(x^2+4y^2-2x+16y+13=0\). || \((1,-2)\)
end

# 8 | Ellipse: Focal Distances
> Find the distances of a point from the two foci.
> Use the property \(SP+S'P=2a\) for loci and triangles.
> Use the auxiliary circle and the eccentric angle.
> Work with the triangle \(SPS'\).

## The two focal distances
Let \(P(x,y)\) be a point of \(\frac{x^2}{a^2}+\frac{y^2}{b^2}=1\), \(a>b\). Its distance from the directrix \(x=\frac ae\) is \(\frac ae-x\). So \(SP=e\left(\frac ae-x\right)=a-ex\). In the same way \(S'P=a+ex\).

thm: Focal distances
\[SP=a-ex,\qquad S'P=a+ex,\qquad SP+S'P=2a.\]
The sum of the focal distances is the same for all points of the ellipse. It is the length of the major axis.
end

fig: l8a | A string of length \(2a\) with its ends fixed at \(S\) and \(S'\) draws the ellipse.

This gives a second definition: an ellipse is the locus of a point whose distances from two fixed points have a constant sum. The sum must be larger than the distance between the fixed points.

exq: JM20250124108 | Product of the focal distances

exq: JM20200905191 | Sum of the focal distances

The product is \(SP\cdot S'P=a^2-e^2x^2\). It is greatest at the ends of the minor axis (\(x=0\)), where it is \(a^2\). It is least at the vertices (\(x=\pm a\)), where it is \(a^2-a^2e^2=b^2\).

## The auxiliary circle and the eccentric angle
The circle on the major axis as diameter, \(x^2+y^2=a^2\), is the **auxiliary circle**. Take a point \(Q(a\cos\theta,a\sin\theta)\) of it and go vertically down to the ellipse. Put \(x=a\cos\theta\) in the ellipse: \(y=b\sin\theta\).

def: Eccentric angle
Every point of the ellipse is \(P(a\cos\theta,\ b\sin\theta)\). The angle \(\theta\) is the **eccentric angle** of \(P\). It is the angle of the point \(Q\) of the auxiliary circle above \(P\).
end

fig: l8b | \(P\) on the ellipse and \(Q\) on the auxiliary circle. The angle \(\theta\) belongs to \(OQ\), not to \(OP\).

For the same \(x\) the ordinates are in the ratio \(PN:QN=b:a\). So the ellipse is the auxiliary circle pressed together in the ratio \(b:a\). This gives its area at once: \(\pi a^2\cdot\frac ba=\pi ab\).

exq: JA20220000111M11Q18 | Ellipse and auxiliary circle

note: \(\theta\) is not the angle of \(OP\)
The slope of \(OP\) is \(\frac{b\sin\theta}{a\cos\theta}=\frac ba\tan\theta\). It is \(\tan\theta\) only for a circle.
end

## The triangle \(SPS'\)
This triangle has the base \(SS'=2ae\) and the other two sides with the sum \(2a\). So its perimeter is always \(2a+2ae\). Its area is \(\frac12\cdot2ae\cdot|y|=ae|y|\).

Let \(\angle SPS'=\varphi\), and write \(p,q\) for the two focal distances. The cosine rule gives \(4a^2e^2=p^2+q^2-2pq\cos\varphi=(p+q)^2-2pq(1+\cos\varphi)\). With \(p+q=2a\):
\[pq=\frac{2a^2(1-e^2)}{1+\cos\varphi}=\frac{2b^2}{1+\cos\varphi}.\]
The area is \(\frac12pq\sin\varphi=b^2\frac{\sin\varphi}{1+\cos\varphi}\).

thm: Triangle \(SPS'\)
- Perimeter \(2a(1+e)\).
- Area \(=ae|y|=b^2\tan\frac{\varphi}2\), where \(\varphi=\angle SPS'\).
- \(\varphi\) is greatest when \(P\) is an end of the minor axis.
- If \(\angle PSS'=\alpha\) and \(\angle PS'S=\beta\), then \(\tan\frac\alpha2\tan\frac\beta2=\frac{1-e}{1+e}\).
end

fig: l8c | The triangle \(SPS'\). Its perimeter does not change when \(P\) moves.

trick: The area from the angle at \(P\)
If \(\angle SPS'=\varphi\), the area of the triangle is \(b^2\tan\frac\varphi2\). For \(\varphi=90^\circ\) it is simply \(b^2\).
end

ex: A right angle at \(P\)
\(P\) is a point of \(\frac{x^2}{25}+\frac{y^2}9=1\) with \(SP\perp S'P\). Find the area of \(SPS'\) and \(|y|\).
sol:
Area \(=b^2\tan45^\circ=9\).
Check: \(p+q=10\) and \(p^2+q^2=64\), so \(pq=18\) and the area is \(9\).
\(ae=4\), so \(4|y|=9\) and \(|y|=\frac94\).
end

ex: Can the angle be \(90^\circ\)?
For which eccentricities does an ellipse have a point \(P\) with \(\angle SPS'=90^\circ\)?
sol:
The greatest angle is at \(B(0,b)\). Half of it has the sine \(\frac{ae}a=e\).
We need \(\sin(\text{half angle})\ge\sin45^\circ\).
\(e\ge\frac1{\sqrt2}\).
end

ex: An equilateral triangle
The foci and one end of the minor axis form an equilateral triangle. Find \(e\).
sol:
\(SB=a\) and \(SS'=2ae\).
\(a=2ae\), so \(e=\frac12\).
end

## The parts of a focal chord
For the parabola we had \(\frac1{SP}+\frac1{SQ}=\frac1a\). In both cases the right side is \(\frac{2}{\text{half of the latus rectum}}\). This is true for every conic when \(S\) is between \(P\) and \(Q\).

thm: Focal chord of an ellipse
If \(PQ\) is a chord through the focus \(S\), then \(\frac1{SP}+\frac1{SQ}=\frac{2a}{b^2}\).
end

ex: The second part
\(PQ\) is a chord of \(\frac{x^2}{16}+\frac{y^2}{12}=1\) through the focus \(S\), and \(SP=\frac52\). Find \(SQ\).
sol:
\(\frac{2a}{b^2}=\frac8{12}=\frac23\).
\(\frac1{SQ}=\frac23-\frac25=\frac4{15}\), so \(SQ=\frac{15}4\).
end

sum:
- \(SP=a-ex\), \(S'P=a+ex\), sum \(2a\); the product is between \(b^2\) and \(a^2\).
- Point \((a\cos\theta,b\sin\theta)\), \(\theta\) = eccentric angle, measured on the auxiliary circle.
- Area of the ellipse \(\pi ab\).
- Triangle \(SPS'\): perimeter \(2a(1+e)\), area \(b^2\tan\frac\varphi2\).
- Focal chord: \(\frac1{SP}+\frac1{SQ}=\frac{2a}{b^2}\).
end

pyq: JM20260122211 JM20250402105 JM20250404210

try:
\(P\) is a point of \(9x^2+25y^2=225\) and \(S,S'\) are the foci. Find the perimeter of \(SPS'\). || 18
Find the greatest value of \(SP\cdot S'P\) for \(\frac{x^2}{36}+\frac{y^2}{20}=1\). || 36
Find the eccentric angle of \(\left(1,\frac{3\sqrt3}2\right)\) on \(\frac{x^2}4+\frac{y^2}9=1\). || \(60^\circ\)
Find the focal distances of \((2,3)\) on \(\frac{x^2}{16}+\frac{y^2}{12}=1\). || 3 and 5
\(P\) is on \(\frac{x^2}{25}+\frac{y^2}{16}=1\) and \(\angle SPS'=60^\circ\). Find the area of \(SPS'\). || \(\frac{16}{\sqrt3}\)
end

own:
L2 | The sum of the distances of a point from \((1,2)\) and \((7,2)\) is 10. Find its locus. || \(\frac{(x-4)^2}{25}+\frac{(y-2)^2}{16}=1\)
L2 | Find the greatest area of the triangle \(SPS'\) for a point \(P\) of \(\frac{x^2}{25}+\frac{y^2}{16}=1\) with the foci \(S,S'\). || \(12\)
L2 | \(P\) is on \(\frac{x^2}{36}+\frac{y^2}{20}=1\) and \(SP=2S'P\), where \(S,S'\) are the foci. Find \(SP\). || \(8\)
L3 | Find the eccentric angles of the points of \(\frac{x^2}6+\frac{y^2}2=1\) whose distance from the centre is 2. || \(\frac\pi4,\frac{3\pi}4,\frac{5\pi}4,\frac{7\pi}4\)
L3 | \(P\) is a point of \(\frac{x^2}{25}+\frac{y^2}9=1\) with \(SP\perp S'P\), where \(S,S'\) are the foci. Find the area of triangle \(SPS'\). || \(9\)
L3 | \(PQ\) is a chord of \(\frac{x^2}{16}+\frac{y^2}{12}=1\) through the focus \(S\), and \(SP=4\). Find \(SQ\). || \(\frac{12}5\)
L2 | Find the \(x\)-coordinate of the points of \(\frac{x^2}{16}+\frac{y^2}7=1\) at a distance \(\frac52\) from the focus \((3,0)\). || \(2\)
L2 | Find the product of the focal distances of an end of a latus rectum of \(\frac{x^2}{25}+\frac{y^2}{16}=1\). || \(\frac{544}{25}\)
L2 | The focal distances of an end of a latus rectum of an ellipse are 3 and 5. Find the eccentricity. || \(\frac12\)
L2 | Find the greatest value of the angle \(SPS'\) for a point \(P\) of \(\frac{x^2}4+\frac{y^2}3=1\) with the foci \(S,S'\). || \(60^\circ\)
end

# 9 | Ellipse: Chords
> Find where a line meets an ellipse and the length of the chord.
> Write the chord joining two eccentric angles and the chord with a given midpoint.
> Use diameters and chords that make a right angle at the centre.

## A line and an ellipse
A point \((x_1,y_1)\) is outside, on or inside the ellipse when \(S_1=\frac{x_1^2}{a^2}+\frac{y_1^2}{b^2}-1\) is positive, zero or negative.

Put \(y=mx+c\) in \(\frac{x^2}{a^2}+\frac{y^2}{b^2}=1\):
\[(a^2m^2+b^2)x^2+2a^2mc\,x+a^2(c^2-b^2)=0.\]
The sign of the discriminant is the sign of \(a^2m^2+b^2-c^2\). So the line cuts the ellipse in two points if \(c^2<a^2m^2+b^2\), touches it if \(c^2=a^2m^2+b^2\), and misses it if \(c^2>a^2m^2+b^2\).

exq: JM20220625294 | Length of a chord

## The chord joining two eccentric angles
The line through \((a\cos\alpha,b\sin\alpha)\) and \((a\cos\beta,b\sin\beta)\) is

thm: Chord joining \(\alpha\) and \(\beta\)
\[\frac xa\cos\frac{\alpha+\beta}2+\frac yb\sin\frac{\alpha+\beta}2=\cos\frac{\alpha-\beta}2.\]
If this chord passes through the focus \((ae,0)\), then \(\tan\frac\alpha2\tan\frac\beta2=\frac{e-1}{e+1}\).
end

To check the chord, put \(x=a\cos\alpha,\ y=b\sin\alpha\). The left side becomes \(\cos\left(\alpha-\frac{\alpha+\beta}2\right)=\cos\frac{\alpha-\beta}2\). The same works for \(\beta\).

For the second part, \((ae,0)\) gives \(e=\frac{\cos\frac{\alpha-\beta}2}{\cos\frac{\alpha+\beta}2}\). Then \(\frac{e-1}{e+1}=\frac{\cos\frac{\alpha-\beta}2-\cos\frac{\alpha+\beta}2}{\cos\frac{\alpha-\beta}2+\cos\frac{\alpha+\beta}2}=\tan\frac\alpha2\tan\frac\beta2\).

ex: A chord from the angles
Find the chord of \(\frac{x^2}{16}+\frac{y^2}9=1\) that joins the points with the eccentric angles \(\frac\pi3\) and \(\frac{2\pi}3\).
sol:
\(\frac{\alpha+\beta}2=\frac\pi2\) and \(\frac{\alpha-\beta}2=-\frac\pi6\).
\(\frac x4\cdot0+\frac y3\cdot1=\frac{\sqrt3}2\).
The chord is \(y=\frac{3\sqrt3}2\).
end

## The chord with a given midpoint
Let \(M(h,k)\) be the midpoint of the chord with ends \((x_1,y_1)\) and \((x_2,y_2)\). Subtract the two equations of the ellipse:
\[\frac{(x_1-x_2)\cdot2h}{a^2}+\frac{(y_1-y_2)\cdot2k}{b^2}=0.\]
So the slope of the chord is \(-\frac{b^2h}{a^2k}\).

thm: Chord with the midpoint \((h,k)\)
\[T=S_1:\qquad\frac{hx}{a^2}+\frac{ky}{b^2}=\frac{h^2}{a^2}+\frac{k^2}{b^2},\qquad\text{slope}=-\frac{b^2h}{a^2k}.\]
Remember it as: (slope of the chord) \(\times\) (slope of \(OM\)) \(=-\frac{b^2}{a^2}\).
end

trick: Slope first
The chord with the midpoint \((h,k)\) has the slope \(-\dfrac{b^2h}{a^2k}\). With this slope and the point \((h,k)\) you can write the chord at once. For a hyperbola the minus sign goes away.
end

exq: JM20240127186 | Length from the midpoint

## Diameters
Take all chords of slope \(m\). Their midpoints satisfy \(-\frac{b^2h}{a^2k}=m\), so they lie on the line \(y=-\frac{b^2}{a^2m}x\) through the centre. This line is the **diameter** that bisects these chords.

Two diameters are **conjugate** if each bisects the chords parallel to the other. Their slopes satisfy \(m_1m_2=-\frac{b^2}{a^2}\). If one ends at the eccentric angle \(\theta\), the other ends at \(\theta+\frac\pi2\).

fig: l9a | The chords parallel to \(CD\) are bisected by \(CP\). The diameters \(CP\) and \(CD\) are conjugate.

thm: Conjugate semi-diameters \(CP,CD\)
- \(CP^2+CD^2=a^2+b^2\).
- The tangents at the four ends form a parallelogram of area \(4ab\).
end

The first follows from \(P(a\cos\theta,b\sin\theta)\) and \(D(-a\sin\theta,b\cos\theta)\): add the squares of all coordinates.

ex: Midpoints of parallel chords
Find the locus of the midpoints of the chords of \(\frac{x^2}9+\frac{y^2}4=1\) with slope 1.
sol:
\(-\frac{4h}{9k}=1\), so \(4h+9k=0\).
The locus is the part of \(4x+9y=0\) inside the ellipse.
end

## A right angle at the centre
Let \(OP\perp OQ\) with \(P,Q\) on the ellipse. If \(OP=r_1\) makes the angle \(\theta\) with the \(x\)-axis, then \(P=(r_1\cos\theta,r_1\sin\theta)\) and \(\frac1{r_1^2}=\frac{\cos^2\theta}{a^2}+\frac{\sin^2\theta}{b^2}\). For \(Q\) the angle is \(\theta+90^\circ\), so \(\frac1{r_2^2}=\frac{\sin^2\theta}{a^2}+\frac{\cos^2\theta}{b^2}\). Add them:

thm: Perpendicular lines from the centre
\[\frac1{OP^2}+\frac1{OQ^2}=\frac1{a^2}+\frac1{b^2}.\]
If \(d\) is the distance of the chord \(PQ\) from \(O\), then also \(\frac1{d^2}=\frac1{a^2}+\frac1{b^2}\). So all such chords touch one fixed circle.
end

The second part is the altitude of the right triangle \(OPQ\): \(d=\frac{OP\cdot OQ}{PQ}\), so \(\frac1{d^2}=\frac{OP^2+OQ^2}{OP^2\cdot OQ^2}\).

fig: l9b | Chords that make a right angle at the centre all touch the same circle.

ex: Distance of such a chord
\(P,Q\) are points of \(\frac{x^2}9+\frac{y^2}4=1\) with \(\angle POQ=90^\circ\). Find the distance of \(PQ\) from the centre \(O\).
sol:
\(\frac1{d^2}=\frac19+\frac14=\frac{13}{36}\).
\(d=\frac6{\sqrt{13}}\).
end

exq: JM20210225265 | Angle at the centre

note: Check that the midpoint is inside
As for the parabola, \(T=S_1\) gives the chord only if \(S_1<0\), that is, if \((h,k)\) is inside the ellipse.
end

sum:
- \(y=mx+c\) cuts the ellipse in two points if \(c^2<a^2m^2+b^2\).
- Midpoint chord: \(T=S_1\); slope of chord \(\times\) slope of \(OM=-\frac{b^2}{a^2}\).
- Conjugate diameters: \(m_1m_2=-\frac{b^2}{a^2}\), \(CP^2+CD^2=a^2+b^2\).
- \(OP\perp OQ\): \(\frac1{OP^2}+\frac1{OQ^2}=\frac1{a^2}+\frac1{b^2}=\frac1{d^2}\).
end

pyq: JM20250124214 JM20260123127 JM20250123203

try:
Find the chord of \(\frac{x^2}{16}+\frac{y^2}9=1\) with the midpoint \((2,1)\). || \(9x+8y=26\)
Is \((3,1)\) inside \(\frac{x^2}{16}+\frac{y^2}4=1\)? || Yes, \(S_1=\frac{13}{16}-1<0\)
Which diameter of \(\frac{x^2}4+\frac{y^2}3=1\) is conjugate to \(y=x\)? || \(3x+4y=0\)
For which \(k\) does \(y=x+k\) cut \(\frac{x^2}9+\frac{y^2}{16}=1\) in two points? || \(-5<k<5\)
\(OP\perp OQ\) for two points of \(\frac{x^2}4+y^2=1\). Find \(\frac1{OP^2}+\frac1{OQ^2}\). || \(\frac54\)
end

own:
L1 | Find the chord of \(\frac{x^2}9+\frac{y^2}4=1\) that joins the points with eccentric angles \(0^\circ\) and \(90^\circ\). || \(2x+3y=6\)
L2 | Find the length of the chord that \(x+2y=6\) cuts from \(x^2+4y^2=20\). || \(\sqrt5\)
L2 | Find the chord of \(\frac{x^2}9+\frac{y^2}4=1\) whose midpoint is \((1,1)\). || \(4x+9y=13\)
L2 | Find the midpoint of the chord that \(y=x+1\) cuts from \(x^2+2y^2=4\). || \(\left(-\frac23,\frac13\right)\)
L2 | \(CP\) and \(CD\) are conjugate semi-diameters of \(\frac{x^2}{25}+\frac{y^2}9=1\) and \(CP=4\). Find \(CD\). || \(3\sqrt2\)
L2 | Find the length of the chord that \(y=x\) cuts from \(\frac{x^2}9+\frac{y^2}{16}=1\). || \(\frac{24\sqrt2}5\)
L2 | The midpoint of the chord \(y=x+c\) of \(\frac{x^2}8+\frac{y^2}4=1\) is on the line \(x=2\). Find \(c\). || \(-3\)
L3 | \(P\) and \(Q\) are points of \(\frac{x^2}{16}+\frac{y^2}9=1\) with \(OP\perp OQ\), where \(O\) is the centre. Find the distance of \(PQ\) from \(O\). || \(\frac{12}5\)
L2 | For which values of \(k\) does \(3x+4y=k\) cut \(\frac{x^2}{16}+\frac{y^2}9=1\) in two points? || \(-12\sqrt2<k<12\sqrt2\)
L2 | Find the slope of the chord of \(4x^2+9y^2=36\) whose midpoint is \((1,-1)\). || \(\frac49\)
end

# 10 | Ellipse: Tangents and Normals
tag: star
> Write tangents and normals in all forms.
> Find tangents from a point, and use the director circle.
> Use the feet of perpendiculars from the foci and the reflection property.

## The tangent
In the last lecture the line \(y=mx+c\) touched the ellipse when \(c^2=a^2m^2+b^2\). The rule \(T=0\) gives the tangent at a point.

thm: Tangents to \(\frac{x^2}{a^2}+\frac{y^2}{b^2}=1\)
- Slope \(m\): \(y=mx\pm\sqrt{a^2m^2+b^2}\). The line \(y=mx+c\) touches at \(\left(-\frac{a^2m}c,\frac{b^2}c\right)\).
- At \((x_1,y_1)\): \(\frac{xx_1}{a^2}+\frac{yy_1}{b^2}=1\).
- At the eccentric angle \(\theta\): \(\frac xa\cos\theta+\frac yb\sin\theta=1\).
- The line \(\ell x+my+n=0\) is a tangent when \(a^2\ell^2+b^2m^2=n^2\).
end

There are always **two** parallel tangents for a given slope, one on each side of the centre.

trick: Where the tangent cuts the axes
The tangent at \((x_1,y_1)\) meets the axes at \(\left(\frac{a^2}{x_1},0\right)\) and \(\left(0,\frac{b^2}{y_1}\right)\). The least area that a tangent forms with the axes is \(ab\).
end

exq: JM20200109250 | A given tangent line

exq: JM20210804213 | Tangent and area with the axes

## Tangents from a point
\(y=mx+c\) passes through \((h,k)\) when \(c=k-mh\). With \(c^2=a^2m^2+b^2\) we get
\[(h^2-a^2)m^2-2hk\,m+(k^2-b^2)=0.\]
Its roots are the slopes of the two tangents. The chord of contact is \(T=0\), and the pair of tangents is \(T^2=SS_1\), as for every conic.

exq: IIT201004112Q34 | Points of contact from an outside point

If the two tangents are perpendicular, the product of the roots is \(-1\): \(\frac{k^2-b^2}{h^2-a^2}=-1\), so \(h^2+k^2=a^2+b^2\).

thm: Director circle
The points from which the two tangents to the ellipse are perpendicular form the circle
\[x^2+y^2=a^2+b^2.\]
end

fig: l10a | Perpendicular tangents meet on the director circle \(x^2+y^2=a^2+b^2\).

ex: Angle between tangents without the slopes
Find the angle between the tangents from \((2\sqrt3,\sqrt{13})\) to \(\frac{x^2}{16}+\frac{y^2}9=1\).
sol:
\(h^2+k^2=12+13=25=16+9\).
The point is on the director circle, so the angle is \(90^\circ\).
end

## The normal
The normal at \((x_1,y_1)\) is perpendicular to the tangent, whose slope is \(-\frac{b^2x_1}{a^2y_1}\).

thm: Normals to \(\frac{x^2}{a^2}+\frac{y^2}{b^2}=1\)
- At \((x_1,y_1)\): \(\frac{a^2x}{x_1}-\frac{b^2y}{y_1}=a^2-b^2\).
- At \(\theta\): \(ax\sec\theta-by\operatorname{cosec}\theta=a^2-b^2\).
- Slope \(m\): \(y=mx\mp\frac{m(a^2-b^2)}{\sqrt{a^2+b^2m^2}}\).
end

exq: JM201704020P70 | Normal at a point

exq: JM20200906289 | A normal through an end of the minor axis

## Properties of tangent and normal
Let the normal at \(P(x_1,y_1)\) meet the major axis at \(G\). Put \(y=0\): \(x=\frac{(a^2-b^2)x_1}{a^2}=e^2x_1\). Then
\[SG=ae-e^2x_1=e\cdot SP,\qquad S'G=e\cdot S'P.\]
So \(\frac{SG}{S'G}=\frac{SP}{S'P}\). By the angle bisector theorem \(PG\) bisects \(\angle SPS'\).

fig: l10b | The normal at \(P\) bisects \(\angle SPS'\). The tangent makes equal angles with \(SP\) and \(S'P\).

**Reflection property.** A ray that leaves one focus is reflected by the ellipse to the other focus. In a "whispering gallery" with an elliptic roof you can hear at one focus what is said softly at the other.

thm: Perpendiculars from the foci to a tangent
- Their feet are on the auxiliary circle \(x^2+y^2=a^2\).
- The product of their lengths is \(b^2\).
end

**Proof of the product.** For the tangent \(\frac xa\cos\theta+\frac yb\sin\theta=1\) put \(D^2=\frac{\cos^2\theta}{a^2}+\frac{\sin^2\theta}{b^2}\). The distances of \((\pm ae,0)\) are \(\frac{1-e\cos\theta}D\) and \(\frac{1+e\cos\theta}D\), and their product is \(\frac{1-e^2\cos^2\theta}{D^2}\). Now \(b^2D^2=(1-e^2)\cos^2\theta+\sin^2\theta=1-e^2\cos^2\theta\). So the product is \(b^2\).

fig: l10c | The feet \(Y,Y'\) of the perpendiculars from the foci lie on the auxiliary circle.

exq: JM20210826112 | Foci and a tangent

note: Plus and minus
Tangent: \(c^2=a^2m^2+b^2\) with **plus** for the ellipse. For the hyperbola it will be a minus. The director circle changes in the same way.
end

sum:
- \(c^2=a^2m^2+b^2\); tangent at \((x_1,y_1)\): \(T=0\); at \(\theta\): \(\frac xa\cos\theta+\frac yb\sin\theta=1\).
- From \((h,k)\): \((h^2-a^2)m^2-2hkm+(k^2-b^2)=0\).
- Director circle \(x^2+y^2=a^2+b^2\).
- Normal: \(\frac{a^2x}{x_1}-\frac{b^2y}{y_1}=a^2-b^2\); it bisects \(\angle SPS'\).
- Feet from the foci: on \(x^2+y^2=a^2\); product of the distances \(b^2\).
end

pyq: JM20250404209 JM20220726278 JM20230131196

try:
Find the tangents of slope 1 to \(\frac{x^2}9+\frac{y^2}{16}=1\). || \(y=x+5\) and \(y=x-5\)
Find the tangent to \(\frac{x^2}4+\frac{y^2}3=1\) at \(\left(1,\frac32\right)\). || \(x+2y=4\)
Find the normal to \(\frac{x^2}4+\frac{y^2}3=1\) at \(\left(1,\frac32\right)\). || \(4x-2y=1\)
Find the director circle of \(\frac{x^2}9+\frac{y^2}7=1\). || \(x^2+y^2=16\)
\(3x+4y=\lambda\) touches \(\frac{x^2}{16}+\frac{y^2}9=1\). Find \(\lambda\). || \(\pm12\sqrt2\)
end

# 11 | Hyperbola: Eccentricity and Foci
> Derive the standard equation of a hyperbola and read all its parts.
> Work with the conjugate and the rectangular hyperbola.
> Handle shifted hyperbolas and find a hyperbola from given facts.

## The standard hyperbola
A hyperbola is a conic with \(e>1\). Take the focus \(S(ae,0)\) and the directrix \(x=\frac ae\), as for the ellipse. The same steps give \(x^2(1-e^2)+y^2=a^2(1-e^2)\). But now \(1-e^2\) is negative. So we write \(b^2=a^2(e^2-1)\).

thm: Standard hyperbola
\[\frac{x^2}{a^2}-\frac{y^2}{b^2}=1,\qquad b^2=a^2(e^2-1),\qquad e=\sqrt{1+\frac{b^2}{a^2}}.\]
end

From \(\frac{x^2}{a^2}=1+\frac{y^2}{b^2}\ge1\) we see that there is no point with \(-a<x<a\). The curve has **two branches**, one on each side.

fig: l11a | The hyperbola \(\frac{x^2}{a^2}-\frac{y^2}{b^2}=1\). The directrices are between the two branches.

def: Parts of the hyperbola
- **Centre** \((0,0)\), **vertices** \((\pm a,0)\).
- **Transverse axis:** the segment of length \(2a\) that joins the vertices. **Conjugate axis:** the segment of length \(2b\) from \((0,-b)\) to \((0,b)\). It does not meet the curve.
- **Foci** \((\pm ae,0)\), with \((ae)^2=a^2+b^2\).
- **Directrices** \(x=\pm\frac ae\).
- **Latus rectum:** length \(\frac{2b^2}a\), ends \(\left(\pm ae,\pm\frac{b^2}a\right)\).
end

Here \(b\) may be smaller than, equal to or larger than \(a\). The sign decides, not the size: \(a^2\) is always the number under the **positive** term.

trick: Values of \(e\) to recognise
\(e^2=1+\frac{b^2}{a^2}\). So \(e=\sqrt2\) means \(b=a\), and \(e=2\) means \(b=\sqrt3\,a\). Also \(\frac{\text{latus rectum}}{\text{transverse axis}}=e^2-1\).
end

exq: JM201904102P104 | Focus from a directrix

exq: KCET20180418087 | From foci and eccentricity

exq: JM201604030P72 | Eccentricity from the latus rectum

A useful parametric form is \((a\sec\theta,\ b\tan\theta)\), because \(\sec^2\theta-\tan^2\theta=1\).

## The conjugate hyperbola
The hyperbola \(\frac{y^2}{b^2}-\frac{x^2}{a^2}=1\) has the transverse and the conjugate axis exchanged. It is the **conjugate** of \(\frac{x^2}{a^2}-\frac{y^2}{b^2}=1\). It opens up and down. Its foci are \((0,\pm be')\) with \((be')^2=a^2+b^2\), and its latus rectum is \(\frac{2a^2}b\).

fig: l11b | A hyperbola and its conjugate. All four foci have the same distance from the centre.

Let \(e\) and \(e'\) be the two eccentricities. Then \(\frac1{e^2}=\frac{a^2}{a^2+b^2}\) and \(\frac1{e'^2}=\frac{b^2}{a^2+b^2}\).

thm: Eccentricities of conjugate hyperbolas
\[\frac1{e^2}+\frac1{e'^2}=1.\]
end

exq: NDA20210418064 | A hyperbola that opens up and down

## The rectangular hyperbola
If \(a=b\), the hyperbola is \(x^2-y^2=a^2\). It is called **rectangular** or equilateral. Then \(e=\sqrt{1+1}=\sqrt2\), whatever \(a\) is. Its latus rectum is \(2a\), equal to the transverse axis.

The larger \(e\) is, the more the branches open.

fig: l11c | The same vertices with \(e=1.1\), \(e=\sqrt2\) and \(e=2.2\).

## Shifted hyperbolas and families

exq: JM20230131296 | A centre that is not the origin

exq: JM201901102P76 | Ellipse or hyperbola?

note: Do not mix the two relations
Ellipse: \((ae)^2=a^2-b^2\). Hyperbola: \((ae)^2=a^2+b^2\). For the hyperbola the focus is always farther out than the vertex.
end

sum:
- \(b^2=a^2(e^2-1)\), \((ae)^2=a^2+b^2\); \(a^2\) is under the positive term.
- Foci \((\pm ae,0)\), directrices \(x=\pm\frac ae\), latus rectum \(\frac{2b^2}a\).
- Conjugate hyperbola: \(\frac1{e^2}+\frac1{e'^2}=1\).
- Rectangular hyperbola: \(a=b\), \(e=\sqrt2\).
- Parametric point \((a\sec\theta,b\tan\theta)\).
end

pyq: JM20250122102 JM20250403222 JM20240201178

try:
Find the eccentricity of \(x^2-3y^2=3\). || \(\frac2{\sqrt3}\)
Find the latus rectum of \(4x^2-9y^2=36\). || \(\frac83\)
Find the foci of \(\frac{y^2}{16}-\frac{x^2}9=1\). || \((0,\pm5)\)
A hyperbola has \(e=2\). Find the eccentricity of its conjugate. || \(\frac2{\sqrt3}\)
Find the hyperbola with vertices \((\pm2,0)\) and foci \((\pm3,0)\). || \(\frac{x^2}4-\frac{y^2}5=1\)
end

# 12 | Hyperbola: Chords
> Find the focal distances and use their constant difference.
> Find where a line meets a hyperbola and on which branches.
> Write the chord with a given midpoint.
> Work with the triangle \(SPS'\) and with right angles at the centre.

## Focal distances
For a point \(P(x,y)\) of the right branch, \(SP=e\left(x-\frac ae\right)=ex-a\) and \(S'P=e\left(x+\frac ae\right)=ex+a\).

thm: Focal distances
For every point \(P\) of \(\frac{x^2}{a^2}-\frac{y^2}{b^2}=1\) the two focal distances are \(e|x|-a\) and \(e|x|+a\). So
\[|SP-S'P|=2a.\]
end

So a hyperbola is the locus of a point whose distances from two fixed points have a constant **difference**. This difference must be smaller than the distance between the fixed points.

fig: l12a | \(S'P-SP=2a\) for all points of the right branch.

exq: JM20250404204 | Sum and product of the focal distances

ex: A hyperbola from its foci
The distances of a point from \((5,0)\) and \((-5,0)\) differ by 8. Find its locus.
sol:
\(2a=8\) and \(ae=5\), so \(a=4\) and \(b^2=25-16=9\).
\(\frac{x^2}{16}-\frac{y^2}9=1\).
end

The product of the focal distances is \(e^2x^2-a^2\). With \(x^2=a^2+\frac{a^2y^2}{b^2}\) you can also write it with the distance from the centre: \(SP\cdot S'P=OP^2-a^2+b^2\).

## The triangle \(SPS'\)
Let \(\angle SPS'=\varphi\). The cosine rule, now with the difference \(2a\), gives \(SP\cdot S'P=\frac{2b^2}{1-\cos\varphi}\).

thm: Area of \(SPS'\)
\[\text{Area}=ae\,|y|=b^2\cot\frac\varphi2.\]
end

trick: The area from the angle at \(P\)
If \(\angle SPS'=\varphi\), the area of the triangle is \(b^2\cot\frac\varphi2\) (for the ellipse it was \(b^2\tan\frac\varphi2\)). For \(\varphi=90^\circ\) both give \(b^2\).
end

exq: JM20260122205 | Area of the triangle \(PSS'\)

## A line and a hyperbola
Put \(y=mx+c\) in the equation:
\[(b^2-a^2m^2)x^2-2a^2mc\,x-a^2(c^2+b^2)=0.\]
The number of common points depends on \(c^2\) and \(a^2m^2-b^2\). The product of the roots is \(-\frac{a^2(c^2+b^2)}{b^2-a^2m^2}\), and its sign tells you about the branches:

- \(|m|<\frac ba\): the product is negative. The line meets **both** branches, once each.
- \(|m|>\frac ba\): the product is positive. If the line cuts the curve, both points are on the **same** branch.
- \(|m|=\frac ba\): the equation is linear. The line is parallel to an asymptote and meets the curve once (or not at all, if \(c=0\)).

fig: l12b | A chord of one branch (red) and a chord that joins the two branches (green).

ex: Length of a chord
Find the length of the chord that \(y=x+1\) cuts from \(3x^2-y^2=3\).
sol:
\(3x^2-(x+1)^2=3\), so \(x^2-x-2=0\) and \(x=2\) or \(x=-1\).
The points are \((2,3)\) and \((-1,0)\), one on each branch.
Length \(=\sqrt{9+9}=3\sqrt2\).
end

## The chord with a given midpoint
As before, subtract the equations of the two ends.

thm: Chord with the midpoint \((h,k)\)
\[T=S_1:\qquad\frac{hx}{a^2}-\frac{ky}{b^2}=\frac{h^2}{a^2}-\frac{k^2}{b^2},\qquad\text{slope}=\frac{b^2h}{a^2k}.\]
So (slope of the chord) \(\times\) (slope of \(OM\)) \(=\frac{b^2}{a^2}\).
end

ex: Chord from its midpoint
Find the chord of \(4x^2-9y^2=36\) with the midpoint \((6,2)\).
sol:
\(4\cdot6x-9\cdot2y=4\cdot36-9\cdot4\), so \(24x-18y=108\).
\(4x-3y=18\).
end

## Special chords
**A double ordinate** is a chord perpendicular to the transverse axis. If its upper end is \((x,y)\), its length is \(2y\).

exq: JM20260404211 | A chord perpendicular to the axis

fig: l12c | The triangle \(OPQ\) exists only if the hyperbola opens wide enough.

**A right angle at the centre.** For \(OP\perp OQ\) the proof is the same as for the ellipse, with a minus sign:
\[\frac1{OP^2}+\frac1{OQ^2}=\frac1{a^2}-\frac1{b^2}=\frac1{d^2},\]
where \(d\) is the distance of \(PQ\) from the centre. Such chords exist only if \(b>a\).

ex: Perpendicular lines from the centre
\(P,Q\) are points of \(\frac{x^2}4-\frac{y^2}9=1\) with \(OP\perp OQ\). Find the distance of \(PQ\) from \(O\).
sol:
\(\frac1{d^2}=\frac14-\frac19=\frac5{36}\).
\(d=\frac6{\sqrt5}\).
end

note: The signs for the left branch
\(SP=ex-a\) is only for the right branch. On the left branch \(x\) is negative, and \(SP=a-ex\), \(S'P=-(a+ex)\). It is safest to use \(e|x|\pm a\).
end

sum:
- Focal distances \(e|x|\mp a\), difference \(2a\).
- \(SP\cdot S'P=e^2x^2-a^2\). Area of \(SPS'=b^2\cot\frac\varphi2\).
- \(|m|<\frac ba\): the line meets both branches. \(|m|>\frac ba\): only one branch.
- Midpoint chord \(T=S_1\), slope \(\frac{b^2h}{a^2k}\).
- \(OP\perp OQ\): \(\frac1{OP^2}+\frac1{OQ^2}=\frac1{a^2}-\frac1{b^2}\).
end

pyq: JM20240130284 JM20260123218 JM20250403123

try:
Find the focal distances of the points of \(\frac{x^2}9-\frac{y^2}{16}=1\) with \(x=6\). || 7 and 13
The distances of a point from \((0,5)\) and \((0,-5)\) differ by 6. Find the locus. || \(\frac{y^2}9-\frac{x^2}{16}=1\)
Find the chord of \(x^2-4y^2=4\) with the midpoint \((4,1)\). || \(x-y=3\)
\(P\) is on \(\frac{x^2}9-\frac{y^2}4=1\) and \(\angle SPS'=60^\circ\). Find the area of \(SPS'\). || \(4\sqrt3\)
Find the shortest distance between points of the two branches of \(\frac{x^2}{25}-\frac{y^2}9=1\). || 10
end

own:
L1 | Find the length of the double ordinate of \(\frac{x^2}9-\frac{y^2}{16}=1\) at \(x=5\). || \(\frac{32}3\)
L2 | Find the length of the chord that \(y=x-2\) cuts from \(x^2-2y^2=4\). || \(4\sqrt2\)
L2 | Find the chord of \(\frac{x^2}9-\frac{y^2}4=1\) whose midpoint is \((6,2)\). || \(4x-3y=18\)
L2 | One focal distance of a point \(P\) of \(\frac{x^2}{16}-\frac{y^2}9=1\) is 10. Find the possible values of the other one. || \(2\) or \(18\)
L2 | For which values of \(m\) does the line \(y=mx\) meet \(\frac{x^2}9-\frac{y^2}{16}=1\)? || \(-\frac43<m<\frac43\)
L2 | \(P\) is on \(\frac{x^2}9-\frac{y^2}{16}=1\) and \(SP\perp S'P\), where \(S,S'\) are the foci. Find the area of triangle \(SPS'\). || \(16\)
L3 | \(P\) is on \(x^2-y^2=9\) and its distance from the centre is 5. Find \(SP\cdot S'P\), where \(S,S'\) are the foci. || \(25\)
L2 | The distances of a point from \((5,0)\) and \((-5,0)\) always differ by 8. Find the locus of the point. || \(\frac{x^2}{16}-\frac{y^2}9=1\)
L2 | Find the length of the chord that \(x=2y\) cuts from \(x^2-y^2=9\). || \(2\sqrt{15}\)
L2 | Find the midpoint of the chord that \(y=2x-3\) cuts from \(x^2-y^2=1\). || \((2,1)\)
end

# 13 | Hyperbola: Tangents and Asymptotes
tag: star
> Write tangents and normals of a hyperbola.
> Find the asymptotes and use their properties.
> Work with the rectangular hyperbola \(xy=c^2\).

## Tangents and normals
All formulas of the ellipse stay true if you change \(b^2\) to \(-b^2\).

thm: Tangents and normals of \(\frac{x^2}{a^2}-\frac{y^2}{b^2}=1\)
- Slope \(m\): \(y=mx\pm\sqrt{a^2m^2-b^2}\), possible only if \(|m|>\frac ba\).
- Tangent at \((x_1,y_1)\): \(\frac{xx_1}{a^2}-\frac{yy_1}{b^2}=1\).
- Tangent at \(\theta\): \(\frac xa\sec\theta-\frac yb\tan\theta=1\).
- Normal at \((x_1,y_1)\): \(\frac{a^2x}{x_1}+\frac{b^2y}{y_1}=a^2+b^2\).
- Tangents from \((h,k)\): \((h^2-a^2)m^2-2hk\,m+(k^2+b^2)=0\).
- Director circle: \(x^2+y^2=a^2-b^2\), only if \(a>b\).
end

trick: From the ellipse to the hyperbola
Take any result for the tangent or normal of the ellipse and change \(b^2\) to \(-b^2\). So \(c^2=a^2m^2+b^2\) becomes \(c^2=a^2m^2-b^2\). You need to learn only one list.
end

exq: JM201901101P67 | Tangents with a given slope

exq: JM201904082P58 | Tangent at a point

exq: JM20220725184 | Tangents from a point

The foci behave as for the ellipse. The feet of the perpendiculars from the foci to a tangent are on \(x^2+y^2=a^2\), the product of these perpendiculars is \(b^2\), and here the **tangent** bisects \(\angle SPS'\).

## Asymptotes
Write the hyperbola as \(y=\pm\frac bax\sqrt{1-\frac{a^2}{x^2}}\). When \(x\) is very large, the square root is almost 1. So the curve comes closer and closer to the lines \(y=\pm\frac bax\), but it never reaches them.

def: Asymptotes
The lines \(y=\pm\frac bax\), together \(\frac{x^2}{a^2}-\frac{y^2}{b^2}=0\), are the **asymptotes** of \(\frac{x^2}{a^2}-\frac{y^2}{b^2}=1\). They are the diagonals of the rectangle with the sides \(2a\) and \(2b\).
end

fig: l13a | The asymptotes are the diagonals of the rectangle \(2a\) by \(2b\).

thm: Facts about asymptotes
- The angle between them that holds the hyperbola is \(2\tan^{-1}\frac ba=2\sec^{-1}e\).
- The equations of a hyperbola, its asymptotes and its conjugate differ only in the constant term, and the three constants are in arithmetic progression.
- The product of the distances of any point of the hyperbola from the asymptotes is \(\frac{a^2b^2}{a^2+b^2}\).
end

The product follows at once: \(\frac{|bx-ay|}{\sqrt{a^2+b^2}}\cdot\frac{|bx+ay|}{\sqrt{a^2+b^2}}=\frac{|b^2x^2-a^2y^2|}{a^2+b^2}\), and \(b^2x^2-a^2y^2=a^2b^2\) on the curve.

ex: Angle and eccentricity
Find the angle between the asymptotes of \(\frac{x^2}3-y^2=1\) that holds the curve, and \(e\).
sol:
\(\tan\frac\varphi2=\frac ba=\frac1{\sqrt3}\), so \(\varphi=60^\circ\).
\(e=\sec30^\circ=\frac2{\sqrt3}\).
end

ex: Asymptotes of a general hyperbola
Find the asymptotes of \(2x^2+5xy+2y^2+4x+5y=0\).
sol:
The pair of asymptotes is \(2x^2+5xy+2y^2+4x+5y+\lambda=0\), with \(\Delta=0\).
\(\Delta=4\lambda+25-\frac{25}2-8-\frac{25}4\lambda=\frac92-\frac94\lambda=0\), so \(\lambda=2\).
\((2x+y+2)(x+2y+1)=0\).
The asymptotes are \(2x+y+2=0\) and \(x+2y+1=0\). The conjugate hyperbola has the constant \(4\).
end

## A tangent between the asymptotes
Let the tangent at \(P\) meet the asymptotes at \(A\) and \(B\).

thm: Tangent and asymptotes
- \(P\) is the midpoint of \(AB\).
- The area of triangle \(OAB\) is always \(ab\).
end

**Proof.** The tangent at \(\theta\) meets \(y=\frac bax\) at \(x=\frac a{\sec\theta-\tan\theta}=a(\sec\theta+\tan\theta)\), and it meets \(y=-\frac bax\) at \(x=a(\sec\theta-\tan\theta)\). The mean of these is \(a\sec\theta\), the \(x\)-coordinate of \(P\). The points are \(A(au,bu)\) and \(B(av,-bv)\) with \(uv=1\). So the area is \(\frac12|au\cdot(-bv)-av\cdot bu|=ab\).

fig: l13b | \(P\) is the midpoint of \(AB\), and the area of \(OAB\) is \(ab\) for every tangent.

## The rectangular hyperbola \(xy=c^2\)
If \(a=b\), the asymptotes are perpendicular. Take them as the coordinate axes. By the product rule above, the product \(xy\) is constant. So the equation is \(xy=c^2\), with \(c^2=\frac{a^2}2\).

thm: \(xy=c^2\)
- Parametric point \(\left(ct,\frac ct\right)\).
- Tangent at \(t\): \(\frac xt+ty=2c\), slope \(-\frac1{t^2}\). At \((x_1,y_1)\): \(\frac x{x_1}+\frac y{y_1}=2\).
- Normal at \(t\) has the slope \(t^2\). It meets the curve again at \(t'\) with \(t^3t'=-1\).
- If a triangle is inscribed in the curve, its orthocentre is on the curve too.
- If a circle cuts the curve at \(t_1,t_2,t_3,t_4\), then \(t_1t_2t_3t_4=1\).
end

fig: l13c | The tangent to \(xy=c^2\) cuts off a triangle of constant area \(2c^2\).

exq: JM20260402211 | A chord of \(xy=12\)

ex: The normal meets the curve again
The normal to \(xy=4\) at \((4,1)\) meets the curve again at \(Q\). Find \(Q\).
sol:
\(c=2\) and \(t=2\). \(t^3t'=-1\) gives \(t'=-\frac18\).
\(Q=\left(2t',\frac2{t'}\right)=\left(-\frac14,-16\right)\).
Check: the slope of the chord is \(\frac{1+16}{4+\frac14}=4=t^2\).
end

note: No tangent of small slope
A hyperbola has no tangent with \(|m|\le\frac ba\) (except the asymptotes, which "touch it at infinity"). If your \(c^2=a^2m^2-b^2\) is negative, there is no such tangent.
end

sum:
- Tangent: \(c^2=a^2m^2-b^2\); at \((x_1,y_1)\): \(T=0\).
- Normal: \(\frac{a^2x}{x_1}+\frac{b^2y}{y_1}=a^2+b^2\). Director circle \(x^2+y^2=a^2-b^2\).
- Asymptotes \(y=\pm\frac bax\); angle \(2\tan^{-1}\frac ba\). Only the constant differs from the hyperbola.
- The point of contact bisects the part of the tangent between the asymptotes; area \(ab\).
- \(xy=c^2\): point \(\left(ct,\frac ct\right)\), tangent \(\frac x{x_1}+\frac y{y_1}=2\), normal again at \(t'=-\frac1{t^3}\).
end

pyq: JM20260122102 JM20230413297 JA20250518204

try:
\(y=2x+c\) touches \(\frac{x^2}9-\frac{y^2}4=1\). Find \(c\). || \(\pm4\sqrt2\)
Find the asymptotes of \(9x^2-4y^2=36\). || \(y=\pm\frac32x\)
Find the tangent to \(x^2-4y^2=4\) at \((4,\sqrt3)\). || \(x-\sqrt3y=1\)
Find the director circle of \(\frac{x^2}{25}-\frac{y^2}9=1\). || \(x^2+y^2=16\)
The asymptotes of a hyperbola are perpendicular. Find \(e\). || \(\sqrt2\)
end

# 15 | Common Tangents
tag: star
> Know one method that finds the common tangents of any two conics.
> Apply it to parabolas, circles, ellipses and hyperbolas.
> Know when the slope method misses a tangent.

## The method
A line that touches two curves is a **common tangent** of them. You already know the condition for \(y=mx+c\) to touch each curve. So:

1. Write the tangent of slope \(m\) to the first curve.
2. Put its \(c\) in the condition of the second curve.
3. Solve the equation for \(m\). Each real root gives a common tangent.

thm: Conditions for \(y=mx+c\) to be a tangent
- \(y^2=4ax\): \(c=\frac am\)
- \(x^2=4ay\): \(c=-am^2\)
- \(x^2+y^2=r^2\): \(c^2=r^2(1+m^2)\)
- \(\frac{x^2}{a^2}+\frac{y^2}{b^2}=1\): \(c^2=a^2m^2+b^2\)
- \(\frac{x^2}{a^2}-\frac{y^2}{b^2}=1\): \(c^2=a^2m^2-b^2\)
- \(y^2=4a(x-h)\): \(c=\frac am-mh\)
- circle with centre \((h,k)\) and radius \(r\): \((k-mh-c)^2=r^2(1+m^2)\)
end

If the curve is not in this list, put \(y=mx+c\) in its equation and make the discriminant zero.

trick: Which curve first?
Write the tangent of the curve that has the simplest slope form. For a parabola this is \(y=mx+\frac am\), with no square root. Then use the condition of the second curve, for a circle simply "distance from the centre \(=r\)".
end

## Two parabolas
For \(y^2=4ax\) and \(x^2=4by\) the two conditions give \(\frac am=-bm^2\), so \(m^3=-\frac ab\). There is exactly one real root. So there is exactly one common tangent.

thm: Common tangent of \(y^2=4ax\) and \(x^2=4by\)
\[m=-\left(\frac ab\right)^{1/3},\qquad a^{1/3}x+b^{1/3}y+(ab)^{2/3}=0.\]
For \(a=b\) it is \(x+y+a=0\).
end

fig: l15a | The parabolas \(y^2=4x\) and \(x^2=4y\) have one common tangent, \(x+y+1=0\).

exq: JM201404060P76 | Two parabolas with different axes

exq: JM202301251100 | Two parabolas with the same axis

## Parabola and circle

exq: JM201904102P106 | Centre at the vertex

fig: l15b | The common tangents of \(y^2=4x\) and \(x^2+y^2=\frac12\) meet on the axis at \((-1,0)\).

Both curves are symmetric about the \(x\)-axis. So the tangents come in pairs \(\pm m\) and meet on this axis. This is a good check for every such question.

exq: IIT200104111Q10 | Centre on the axis

## Ellipse and circle

exq: JM20230410299 | Same centre

fig: l15c | An ellipse and a circle with the same centre that cut each other have four common tangents.

For the ellipse with half axes \(a>b\) and the circle of radius \(r\) you get \(m^2=\frac{r^2-b^2}{a^2-r^2}\). So common tangents exist only if \(b\le r\le a\), that is, if the two curves meet.

## With a hyperbola

exq: JM20220727277 | Ellipse and hyperbola

exq: JM201904122P53 | A curve that is not in the list

## The points of contact
When the slope \(m\) is known, each formula gives the point of contact: \(\left(\frac a{m^2},\frac{2a}m\right)\) on \(y^2=4ax\), and \(\left(-\frac{a^2m}c,\frac{b^2}c\right)\) on the ellipse. On a circle it is the foot of the perpendicular from the centre. So you can find the length of the common tangent between the contacts, or an area, without solving any quadratic.

exq: JM20230410195 | Distance between the contacts

note: Vertical tangents have no slope
The method gives only tangents with a slope. Check the vertical lines separately. For example, \(\frac{x^2}4+\frac{y^2}9=1\) and \((x-1)^2+y^2=1\) both have the tangent \(x=2\), and no equation in \(m\) will show it.
end

sum:
- Tangent of one curve with slope \(m\) + condition of the other = equation in \(m\).
- \(y^2=4ax\) and \(x^2=4ay\): \(x+y+a=0\).
- Ellipse and concentric circle: \(m^2=\frac{r^2-b^2}{a^2-r^2}\).
- Use symmetry as a check, and look for vertical common tangents separately.
end

pyq: JM202301302104 JA20230000111M11Q02 JM20220726280

try:
Find the common tangent of \(y^2=12x\) and \(x^2=12y\). || \(x+y+3=0\)
Find the slopes of the common tangents of \(\frac{x^2}9+\frac{y^2}4=1\) and \(x^2+y^2=5\). || \(\pm\frac12\)
Find the common tangents of \(y^2=12x\) and \(x^2+y^2=\frac92\). || \(y=x+3\) and \(y=-x-3\)
Find \(m^2\) for the common tangents of \(\frac{x^2}9-\frac{y^2}4=1\) and \(x^2+y^2=4\). || \(\frac85\)
Find the slopes of the common tangents of \(y^2=4x\) and \(\frac{x^2}2+y^2=1\). || \(\pm\frac1{\sqrt2}\)
end

# 16 | Two Conics Together
> Compare two conics that share their foci or their axes.
> Find where two conics meet and at what angle.
> Use one equation for all conics through the common points.

## Conics with the same foci
Conics with the same two foci are called **confocal**. The number \(c=ae\) is the same for them, but \(a\) and \(e\) are different.

- For an ellipse: \(c^2=a^2-b^2\).
- For a hyperbola: \(c^2=a_1^2+b_1^2\).

Most questions of this kind need only these two lines. Find \(c\) from the first conic, then \(a_1=\frac c{e_1}\) for the second, and then \(b_1\).

trick: Work with \(ae\), not with \(b\)
Same foci means \(a_1e_1=a_2e_2\). If three of these four numbers are known, the fourth follows at once. Find \(b\) only at the end.
end

exq: JM20200903194 | Hyperbola from an ellipse

thm: Confocal conics cut at right angles
If an ellipse and a hyperbola have the same foci, their tangents at each common point are perpendicular.
end

**Reason.** At a common point \(P\) the normal of the ellipse bisects \(\angle SPS'\), and the tangent of the hyperbola bisects the same angle. So the normal of the ellipse and the tangent of the hyperbola are the same line.

fig: l16a | A confocal ellipse and hyperbola. The tangent of one is the normal of the other.

ex: Check with numbers
Show that \(\frac{x^2}{16}+\frac{y^2}7=1\) and \(\frac{x^2}4-\frac{y^2}5=1\) cut at right angles.
sol:
Both have \(c^2=9\).
For the common points: \(y^2=5\left(\frac{x^2}4-1\right)\), and the first equation gives \(x^2=\frac{64}9,\ y^2=\frac{35}9\).
The slopes are \(-\frac{7x}{16y}\) and \(\frac{5x}{4y}\). Their product is \(-\frac{35x^2}{64y^2}=-\frac{35\cdot64}{64\cdot35}=-1\).
end

## Conics with the same \(a\) and \(b\)
Compare \(\frac{x^2}{a^2}+\frac{y^2}{b^2}=1\) and \(\frac{x^2}{a^2}-\frac{y^2}{b^2}=1\) with \(a>b\). Then \(e_1^2=1-\frac{b^2}{a^2}\) and \(e_2^2=1+\frac{b^2}{a^2}\). So
\[e_1^2+e_2^2=2.\]

exq: JM20240201179 | Two eccentricities

## Where two conics meet
Remove one variable. If both equations have only \(x^2\) and \(y^2\), treat \(x^2\) and \(y^2\) as the unknowns; the equations are then linear. The four common points are \((\pm p,\pm q)\) and form a rectangle of area \(4pq\).

exq: JM20240129123 | Four common points

If a parabola is one of the curves, some roots may have to be left out.

exq: IIT201204081Q60 | Common chord of a circle and a parabola

fig: l16b | The parabola \(y^2=12x\) and the ellipse \(\frac{x^2}{25}+\frac{y^2}{16}=1\) share the focus \((3,0)\).

## The angle between two curves
The angle between two curves at a common point is the angle between their tangents there. Find both slopes by differentiating, then use the angle formula. The curves are **orthogonal** if the angle is \(90^\circ\).

exq: JM201901091P79 | Angle between two parabolas

fig: l16c | The parabolas \(y^2=4x\) and \(x^2=4y\) meet at \((0,0)\) and \((4,4)\).

## All conics through the common points
Let \(S=0\) and \(S'=0\) be two conics. For every number \(\lambda\) the equation
\[S+\lambda S'=0\]
is a conic through all their common points. The reason is the same as for families of lines and circles: a point that makes both \(S\) and \(S'\) zero makes the sum zero. Choose \(\lambda\) to get the conic you want.

ex: A circle through the common points
Find the circle through the common points of \(x^2+4y^2=20\) and \(x^2-y^2=15\).
sol:
\((x^2+4y^2-20)+\lambda(x^2-y^2-15)=0\).
For a circle the coefficients are equal: \(1+\lambda=4-\lambda\), so \(\lambda=\frac32\).
\(\frac52x^2+\frac52y^2=20+\frac{45}2\), so \(x^2+y^2=17\).
end

note: Which axis holds the foci?
"Same foci" also means the same axis. If the ellipse is \(\frac{x^2}9+\frac{y^2}{25}=1\), its foci are on the \(y\)-axis, so the hyperbola must be \(\frac{y^2}{a^2}-\frac{x^2}{b^2}=1\).
end

sum:
- Same foci: \(c\) is common. Ellipse \(c^2=a^2-b^2\), hyperbola \(c^2=a^2+b^2\).
- A confocal ellipse and hyperbola cut at \(90^\circ\).
- Same \(a,b\) with \(a>b\): \(e_1^2+e_2^2=2\).
- Common points of central conics with the same axes: solve for \(x^2\) and \(y^2\); area of the rectangle \(4|xy|\).
- \(S+\lambda S'=0\): all conics through the common points.
end

pyq: JM20260121112 JM20260128201 JM20250129106

try:
A hyperbola has the foci of \(\frac{x^2}{49}+\frac{y^2}{24}=1\) and the transverse axis 6. Find its equation. || \(\frac{x^2}9-\frac{y^2}{16}=1\)
At what angle do \(y^2=4x\) and \(x^2=4y\) cut at the origin? || \(90^\circ\)
Where do \(y^2=4x\) and \(x^2+y^2=12\) meet? || \((2,\pm2\sqrt2)\)
\(\frac{x^2}{a^2}+\frac{y^2}{b^2}=1\), \(a>b\), has \(e=\frac35\). Find \(e\) of \(\frac{x^2}{a^2}-\frac{y^2}{b^2}=1\). || \(\frac{\sqrt{41}}5\)
Find the length of the common chord of \(x^2=8y\) and \(y^2=x\). || \(2\sqrt5\)
end

# 17 | Area and Maximum-Minimum
> Find the shortest distance from a point, a line or a circle to a conic.
> Find the greatest or least areas connected with an ellipse.
> Find areas of triangles and of parabolic segments.

## The shortest distance from a point
Let \(A\) be a fixed point and \(P\) a point that moves on a smooth curve. When \(AP\) is shortest, the circle with centre \(A\) and radius \(AP\) touches the curve at \(P\). So \(AP\) is perpendicular to the tangent.

thm: Shortest distance
The shortest distance from a point to a curve is measured along a **normal** of the curve.
end

fig: l17a | The shortest segment from \(A\) to the parabola is along a normal.

So write the normal through \(A\). If there are several, compare the distances.

exq: JM20210720283 | A point off the axis

For a point \((h,0)\) of the axis you can also work directly: \(AP^2=(x-h)^2+4ax\) with \(x\ge0\). This is a quadratic in \(x\), and it is least at \(x=h-2a\).

thm: From \((h,0)\) to \(y^2=4ax\)
- If \(h>2a\), the shortest distance is \(2\sqrt{a(h-a)}\), at the two points with \(x=h-2a\).
- If \(0\le h\le2a\), the shortest distance is \(h\), at the vertex.
end

exq: JM20250123219 | A point of the axis

## From a circle or a line to a curve
**Circle.** Find the shortest distance from the **centre** to the curve, then subtract the radius (if the curve is outside the circle).

trick: The nearest point of a parabola
The point of \(y^2=4ax\) that is nearest to a line of slope \(m\) (which does not meet the curve) is \(\left(\frac{a}{m^2},\frac{2a}{m}\right)\). Its distance from the line is the answer.
end

exq: JM20240127187 | From the centre of a circle

**Line.** Let a line \(L\) not meet the curve. At the nearest point the tangent is parallel to \(L\). So find the tangent parallel to \(L\). The distance between the two parallel lines is the answer.

exq: JM20210225266 | Line and parabola

fig: l17b | At the nearest point the tangent is parallel to the line.

ex: Farthest point of an ellipse
Find the greatest distance from \((0,2)\) to a point of \(\frac{x^2}9+\frac{y^2}4=1\).
sol:
\(P=(3\cos\theta,2\sin\theta)\). With \(s=\sin\theta\): \(d^2=9(1-s^2)+4(s-1)^2=13-8s-5s^2\).
This is greatest at \(s=-\frac45\), and \(-1\le s\le1\) is satisfied.
\(d^2=13+\frac{32}5-\frac{16}5=\frac{81}5\), so \(d=\frac9{\sqrt5}\).
end

note: Check the range
A quadratic in \(\sin\theta\) or in \(x\) may have its turning point outside the possible values. Then the greatest or least value is at an end of the range. For example, the point nearest to \((h,0)\) with \(h<2a\) is the vertex, not \(x=h-2a<0\).
end

## Greatest areas inside an ellipse
**Rectangle.** Let the corner in the first quadrant be \((a\cos\theta,b\sin\theta)\). The area is \(4ab\sin\theta\cos\theta=2ab\sin2\theta\le2ab\).

**Triangle.** An ellipse is a circle of radius \(a\) pressed together in the ratio \(b:a\). All areas are multiplied by \(\frac ba\). In a circle the largest inscribed triangle is equilateral, with the area \(\frac{3\sqrt3}4a^2\). So in the ellipse the greatest area is \(\frac{3\sqrt3}4ab\).

fig: l17c | The largest rectangle in the ellipse has the area \(2ab\).

thm: Areas for \(\frac{x^2}{a^2}+\frac{y^2}{b^2}=1\)
- Area of the ellipse: \(\pi ab\).
- Greatest inscribed rectangle: \(2ab\).
- Greatest inscribed triangle: \(\frac{3\sqrt3}4ab\).
- A tangent forms with the axes a triangle of area at least \(ab\).
- The part of a tangent between the axes has the length at least \(a+b\).
end

For the last two, the tangent at \(\theta\) has the intercepts \(\frac a{\cos\theta}\) and \(\frac b{\sin\theta}\). The area is \(\frac{ab}{\sin2\theta}\ge ab\). The square of the length is
\[\frac{a^2}{\cos^2\theta}+\frac{b^2}{\sin^2\theta}=a^2+b^2+a^2\tan^2\theta+b^2\cot^2\theta\ge a^2+b^2+2ab.\]

ex: Greatest rectangle and triangle
Find the area of the greatest rectangle inscribed in \(\frac{x^2}{16}+\frac{y^2}9=1\), and of the greatest triangle inscribed in \(\frac{x^2}{16}+\frac{y^2}3=1\).
sol:
Rectangle: \(2\cdot4\cdot3=24\).
Triangle: \(\frac{3\sqrt3}4\cdot4\cdot\sqrt3=9\).
end

## Areas with a parabola
Three areas come up often:

- Triangle with the corners \(t_1,t_2,t_3\) on \(y^2=4ax\): \(a^2|(t_1-t_2)(t_2-t_3)(t_3-t_1)|\).
- Region between \(y^2=4ax\) and a double ordinate: \(\frac23\times\) base \(\times\) height.
- Region between \(y^2=4ax\) and the chord with end ordinates \(y_1,y_2\): \(\frac{|y_1-y_2|^3}{24a}\).

ex: A parabolic segment
Find the area of the region between \(y^2=4x\) and \(x=4\).
sol:
The ends of the double ordinate are \((4,\pm4)\), so the base is 8 and the height is 4.
Area \(=\frac23\cdot8\cdot4=\frac{64}3\).
The other formula gives the same: \(\frac{8^3}{24}=\frac{64}3\).
end

sum:
- The shortest distance to a curve is along a normal. For a circle use the centre, for a line use the parallel tangent.
- From \((h,0)\) to \(y^2=4ax\): \(2\sqrt{a(h-a)}\) if \(h>2a\).
- Ellipse: area \(\pi ab\), rectangle \(2ab\), triangle \(\frac{3\sqrt3}4ab\).
- Tangent of an ellipse with the axes: area at least \(ab\), length at least \(a+b\).
- Segment of a parabola: \(\frac23\times\) base \(\times\) height, or \(\frac{|y_1-y_2|^3}{24a}\).
end

pyq: JM20250403206 JM20230124174 JM20220624297

try:
Find the shortest distance from \((6,0)\) to \(y^2=8x\). || \(4\sqrt2\)
Find the area of the greatest rectangle inscribed in \(\frac{x^2}9+y^2=1\). || 6
Find the shortest distance from \(\frac{x^2}{16}+\frac{y^2}9=1\) to the line \(x+y=10\). || \(\frac5{\sqrt2}\)
Find the least area of the triangle that a tangent of \(\frac{x^2}{25}+\frac{y^2}4=1\) forms with the axes. || 10
Find the area of the region inside \(\frac{x^2}9+\frac{y^2}4=1\). || \(6\pi\)
end

# 18 | Locus Problems on Conics
> Know the main methods for a locus on a conic.
> Find loci of midpoints of chords and of meeting points of tangents.
> Recognise a conic from its definition.

## The four methods
A locus question asks for the path of a point \((h,k)\). For conics four methods are enough:

1. **Midpoint of a chord:** write \(T=S_1\) and use the condition on the chord.
2. **Meeting point of two tangents:** write the quadratic in \(m\) through \((h,k)\) and use the sum and the product of its roots, or use the chord of contact \(T=0\).
3. **Parameter:** write \(h\) and \(k\) with the parameter \(t\) or \(\theta\), then remove it.
4. **Definition:** find a constant sum, a constant difference or a constant ratio of distances.

At the end write \(x,y\) for \(h,k\).

## Midpoints of chords
The chord with the midpoint \((h,k)\) of \(y^2=4ax\) is \(ky-2a(x+h)=k^2-4ah\). Now use the condition:

- through a fixed point \((\alpha,\beta)\): put this point in the equation;
- of a given slope: \(\frac{2a}k=m\);
- right angle at the vertex: the chord passes through \((4a,0)\);
- tangent to another curve: use the condition of tangency.

trick: Test the locus with a special chord
For focal chords take the latus rectum: its midpoint is the focus. So the locus must pass through the focus. An option that does not is wrong.
end

exq: JM20260408211 | Midpoints of chords with a right angle at the vertex

fig: l18a | The midpoints of the focal chords of \(y^2=8x\) lie on the parabola \(y^2=4(x-2)\).

exq: JM20260406212 | Chords of an ellipse through a focus

## Meeting points of tangents
For \(y^2=4ax\) the slopes of the tangents from \((h,k)\) satisfy \(hm^2-km+a=0\). So any condition on the slopes becomes a condition on \(h\) and \(k\).

ex: A condition on the slopes
The slopes of the two tangents from \(P\) to \(y^2=4ax\) have the sum 2. Find the locus of \(P\).
sol:
\(m_1+m_2=\frac kh=2\).
The locus is \(y=2x\) (its part outside the parabola).
end

ex: Tangents at \(45^\circ\)
Two tangents of \(y^2=4x\) meet at \(45^\circ\). Find the locus of their meeting point.
sol:
\(hm^2-km+1=0\): \(m_1+m_2=\frac kh\), \(m_1m_2=\frac1h\).
\(\tan^245^\circ=\frac{(m_1+m_2)^2-4m_1m_2}{(1+m_1m_2)^2}=\frac{k^2-4h}{(h+1)^2}=1\).
\(y^2-4x=(x+1)^2\), so \(x^2-y^2+6x+1=0\).
It is a rectangular hyperbola.
end

You know the special case of \(90^\circ\): the directrix for a parabola, and the director circle for an ellipse or a hyperbola.

## Using a parameter

exq: IIT200904122Q27 | Centroid of a triangle

exq: JM201901111P62 | Midpoint of the intercept of a tangent

**A sliding rod.** Let a rod \(AB\) slide with \(A\) on the \(x\)-axis and \(B\) on the \(y\)-axis. Take a point \(P\) of the rod with \(PA=p\) and \(PB=q\). If the rod makes the angle \(\theta\) with the \(x\)-axis, then \(P\) has the distance \(q\cos\theta\) from the \(y\)-axis and \(p\sin\theta\) from the \(x\)-axis. So \(P\) moves on the ellipse \(\frac{x^2}{q^2}+\frac{y^2}{p^2}=1\). Only for the midpoint is it a circle.

fig: l18b | A point of a sliding rod moves on an ellipse with the half axes \(PB\) and \(PA\).

exq: JM201404111P15 | A sliding staircase

## From the definition
Look for circles that touch something. If a moving circle has the centre \(P\) and the radius \(r\), then:

- it passes through \(A\): \(PA=r\);
- it touches a line: the distance of \(P\) from the line is \(r\);
- it touches a circle with centre \(C\) and radius \(R\) from outside: \(PC=R+r\); inside this circle: \(PC=R-r\).

Remove \(r\) from two such equations. What is left is often the definition of a conic.

thm: Loci of centres
A circle moves under two conditions. Its centre moves on
- a **parabola**, if it passes through a fixed point and touches a fixed line;
- an **ellipse**, if it passes through a fixed point inside a fixed circle and touches this circle;
- a **hyperbola** (one branch), if it touches two fixed circles of different radii, both from outside, when these circles are outside each other.
end

ex: Touching a line and a circle
A circle touches the \(y\)-axis and touches the circle \((x-3)^2+y^2=4\) from outside. Its centre has a positive \(x\)-coordinate. Find the locus of its centre.
sol:
Let the centre be \((h,k)\), \(h>0\). Its radius is \(h\).
\(\sqrt{(h-3)^2+k^2}=h+2\).
\(-6h+9+k^2=4h+4\), so \(k^2=10h-5\).
The locus is the parabola \(y^2=5(2x-1)\).
end

fig: l18c | The centre \(P\) is equally far from \((3,0)\) and from the line \(x=-2\), so it moves on a parabola.

exq: IIT200105200Q09 | A circle between two circles

note: Only a part of the curve
The equation you find may hold more points than the path. Midpoints of chords must be inside the conic, and points from which two tangents are drawn must be outside. In JEE the equation is usually enough, but a question about a region or a length needs the right part.
end

sum:
- Midpoint of a chord: \(T=S_1\) + condition.
- Two tangents: quadratic in \(m\), sum and product of the roots.
- Parameter: remove it with \(\cos^2\theta+\sin^2\theta=1\) or \(\left(t+\frac1t\right)^2=\left(t-\frac1t\right)^2+4\).
- Point of a sliding rod: ellipse.
- Constant sum: ellipse. Constant difference: hyperbola. Equal distances from a point and a line: parabola.
end

pyq: JM20260122201 JM20260121215 JM20260402223

try:
Find the locus of the midpoints of the chords of \(y^2=12x\) with slope 2. || \(y=3\)
Find the locus of the midpoints of the focal chords of \(y^2=4x\). || \(y^2=2(x-1)\)
Perpendicular tangents of \(\frac{x^2}9+\frac{y^2}4=1\) meet at \(P\). Find the locus of \(P\). || \(x^2+y^2=13\)
A circle passes through \((2,0)\) and touches \(x=-2\). Find the locus of its centre. || \(y^2=8x\)
Find the locus of the midpoints of the chords of \(x^2=8y\) through its vertex. || \(x^2=4y\)
end
