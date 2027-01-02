cover: l7a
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

start: Shine a torch on a wall
Hold a torch straight at the wall: you see a circle. Tilt it slowly. The circle becomes longer, then one end runs away to infinity, and at last you see a curve that never closes. These are the three conics of this chapter, all from one cone of light.
end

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

fig: l2a | One focus, one directrix, three values of \(e\)

If you square this condition, you always get an equation of the second degree in \(x\) and \(y\). So the general equation \(ax^2+2hxy+by^2+2gx+2fy+c=0\) can be any conic.

thm: Which conic is it?
Let \(\Delta=abc+2fgh-af^2-bg^2-ch^2\). If \(\Delta=0\), the equation is a pair of lines. If \(\Delta\ne0\), look at the terms of degree 2:
- \(h^2=ab\): parabola (the terms of degree 2 form a perfect square);
- \(h^2<ab\): ellipse, or a circle if also \(a=b\) and \(h=0\) (it may have no real points);
- \(h^2>ab\): hyperbola.
end

proof: the sign of \(h^2-ab\) decides
Turn the coordinate axes through an angle \(\theta\). The equation changes to \(a'x^2+2h'xy+b'y^2+\dots=0\), and direct multiplication shows that \(h'^2-a'b'=h^2-ab\).
Choose \(\theta\) so that the \(xy\) term disappears: \(h'=0\). This is always possible. Then \(h^2-ab=-a'b'\).
If \(h^2<ab\), then \(a'b'>0\): both square terms have the same sign. After completing the squares this is an ellipse.
If \(h^2>ab\), then \(a'b'<0\): the signs are opposite. This is a hyperbola.
If \(h^2=ab\), then \(a'b'=0\): only one variable is squared. This is a parabola.
The case \(\Delta=0\) was proved in the chapter Straight Lines: the equation is then a pair of lines.
end

exq: JM20250407103 | Points from focus and directrix

## The standard parabola
Choose the axes so that the equation is as simple as possible. Put the focus at \(S(a,0)\) and take \(x=-a\) as the directrix, with \(a>0\). For a point \(P(x,y)\) with \(PM\) perpendicular to the directrix, \(SP=PM\) means
\[(x-a)^2+y^2=(x+a)^2.\]
The squares \(x^2\) and \(a^2\) cancel, and \(y^2=4ax\) is left.

fig: l2b | The parabola \(y^2=4ax\)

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

fig: l2c | The parabola \((y-2)^2=8(x-2)\)

trick: Read the direction in two looks
1. The variable that is **not** squared gives the direction of the axis.
2. The sign of its coefficient (written on the other side of the square) tells the side to which the curve opens.

The size of this coefficient is the latus rectum.
end

exq: IIT200104111Q14 | Completing the square

exn: AL-11M11-DY1-8 | A parabola that opens downwards

## A parabola in any position

The axis of a parabola may have any direction. Then we describe the curve by two distances and not by coordinates.

thm: The rule for every parabola
\[(\text{distance from the axis})^2=(\text{latus rectum})\times(\text{distance from the tangent at the vertex}).\]
- The vertex is midway between the focus and the foot of the perpendicular from the focus to the directrix.
- Latus rectum \(=2\times\)(distance from focus to directrix) \(=4\times\)(distance from vertex to focus).
end

proof: the rule in every position
fig: l2d | The parabola \((x-y)^2=16(x+y-2)\)
For \(y^2=4ax\), the distance of \(P(x,y)\) from the axis is \(|y|\), and its distance from the tangent at the vertex \((x=0)\) is \(x\). The latus rectum is \(4a\).
So \(y^2=4ax\) says: (distance from the axis)\(^2=\) (latus rectum) \(\times\) (distance from the tangent at the vertex).
Turn or move the whole figure. Distances do not change, so the rule is true for every parabola.
The focus \(S(a,0)\) is at the distance \(2a\) from the directrix \(x=-a\), and the vertex \(O\) is midway between them. So \(4a=2\cdot2a=4\cdot OS\).
end

exq: JM20250404216 | Vertex and focus are given

exn: AL-11M11-O4-6 | A turned parabola

note: The two lines must be perpendicular
You can read the axis and the tangent at the vertex only when the line inside the square and the line on the right side are perpendicular. If they are not, add a constant \(\lambda\) inside the square, and choose \(\lambda\) so that they become perpendicular.
end

## Inside or outside, and the parametric point
Let \(S_1=y_1^2-4ax_1\). The point \((x_1,y_1)\) is outside the parabola \(y^2=4ax\) if \(S_1>0\), on it if \(S_1=0\), and inside it (on the side of the focus) if \(S_1<0\).

Every point of \(y^2=4ax\) can be written as \((at^2,\ 2at)\) with one real number \(t\), because \((2at)^2=4a\cdot at^2\). We call it "the point \(t\)". One letter instead of two makes most proofs short. The focal distance of the point \(t\) is \(a(1+t^2)\).

exn: AL-11M11-DY2-1 | A point inside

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

start: Why is the receiver placed at the focus?
A dish antenna collects all signals at one point, the focus. Every straight line through this point cuts the dish in two parts. The two parts can be very different, and still one sum is always the same. Which one?
end

## The condition for a focal chord
A chord that passes through the focus is a **focal chord**. Let its ends be \(P(at_1^2,2at_1)\) and \(Q(at_2^2,2at_2)\) on \(y^2=4ax\).

thm: Ends of a focal chord
\[t_1t_2=-1.\]
If one end is \((at^2,2at)\), the other end is \(\left(\frac{a}{t^2},-\frac{2a}{t}\right)\). So the product of the \(x\)-coordinates is \(a^2\) and the product of the \(y\)-coordinates is \(-4a^2\).
end

proof: \(t_1t_2=-1\)
fig: l3a | A focal chord \(PQ\)
The slope of \(PQ\) is \(\dfrac{2a(t_1-t_2)}{a(t_1^2-t_2^2)}=\dfrac{2}{t_1+t_2}\).
So the chord is \(y-2at_1=\dfrac{2}{t_1+t_2}(x-at_1^2)\), which becomes \(2x-(t_1+t_2)y+2at_1t_2=0\).
It passes through \(S(a,0)\) when \(2a+2at_1t_2=0\), that is, \(t_1t_2=-1\).
Put \(t_2=-\dfrac1t\) in \((at_2^2,2at_2)\): the other end is \(\left(\dfrac{a}{t^2},-\dfrac{2a}{t}\right)\). Multiply the coordinates to get \(a^2\) and \(-4a^2\).
(If \(t_1+t_2=0\), the chord is \(x=at_1^2\). It passes through \(S\) when \(t_1^2=1\), and again \(t_1t_2=-1\).)
end

exq: JM201904091P57 | Length from one end

## The length of a focal chord

How long is a focal chord? It is the sum of the two focal distances of its ends.

thm: Length of a focal chord
\[PQ=a\left(t+\frac1t\right)^2=4a\operatorname{cosec}^2\theta=\frac{4a^3}{p^2},\]
where \(\theta\) is the angle with the axis and \(p\) is the distance from the vertex. The shortest focal chord is the latus rectum, with the length \(4a\).
end

proof: the three forms of the length
Each end is as far from \(S\) as from the directrix: \(SP=at^2+a\) and \(SQ=\dfrac{a}{t^2}+a\).
\(PQ=SP+SQ=a\left(t^2+2+\dfrac1{t^2}\right)=a\left(t+\dfrac1t\right)^2\).
The slope of the chord is \(\tan\theta=\dfrac{2}{t-\frac1t}\), so \(t-\dfrac1t=2\cot\theta\).
\(\left(t+\dfrac1t\right)^2=\left(t-\dfrac1t\right)^2+4=4\cot^2\theta+4=4\operatorname{cosec}^2\theta\). So \(PQ=4a\operatorname{cosec}^2\theta\).
The distance of the chord from the vertex is \(p=OS\sin\theta=a\sin\theta\). So \(\operatorname{cosec}^2\theta=\dfrac{a^2}{p^2}\) and \(PQ=\dfrac{4a^3}{p^2}\).
\(\operatorname{cosec}^2\theta\ge1\), so the least length is \(4a\), for \(\theta=90^\circ\).
end

exn: BB-19-1-016 | The angle is given

exq: JM20240404171 | The length is given

exq: JM20220630164 | Area with the vertex

## The two parts of a focal chord

The focus cuts a focal chord in two parts. One part may be short and the other long, but one sum never changes.

thm: The two parts
\[\frac1{SP}+\frac1{SQ}=\frac1a.\]
In words: half of the latus rectum, \(2a\), is the harmonic mean of \(SP\) and \(SQ\).
end

proof: the sum \(\dfrac1{SP}+\dfrac1{SQ}\)
\(SP=a(1+t^2)\) and \(SQ=a\left(1+\dfrac1{t^2}\right)=\dfrac{a(1+t^2)}{t^2}\).
\(\dfrac1{SP}+\dfrac1{SQ}=\dfrac{1}{a(1+t^2)}+\dfrac{t^2}{a(1+t^2)}=\dfrac{1+t^2}{a(1+t^2)}=\dfrac1a\).
The harmonic mean of \(SP\) and \(SQ\) is \(\dfrac{2}{\frac1{SP}+\frac1{SQ}}=2a\).
end

trick: Latus rectum from the two parts
If a focal chord is divided by the focus into parts \(p\) and \(q\), then
\[\text{latus rectum}=4a=\frac{4pq}{p+q}.\]
You need neither the equation nor the slope.
end

exq: JM20250402204 | The ratio of the two parts

## Circles on a focal chord and on a focal distance

Circles and focal chords fit together in a surprising way.

fig: l3c | The circle on a focal distance

thm: Circles and the right angle at the focus
- The circle on a focal chord as diameter touches the directrix.
- The circle on a focal distance as diameter touches the tangent at the vertex.
- If \(M,N\) are the feet of the perpendiculars from the ends of a focal chord to the directrix, then \(\angle MSN=90^\circ\).
end

proof: the three facts
fig: l3b | The circle on a focal chord
**Focal chord.** Let \(M,N\) be the feet of the perpendiculars from \(P,Q\) to the directrix and \(C\) the midpoint of \(PQ\). The distance of \(C\) from the directrix is \(\dfrac{PM+QN}{2}=\dfrac{SP+SQ}{2}=\dfrac{PQ}{2}\).
This is the radius of the circle on \(PQ\). So the circle touches the directrix.
**Focal distance.** The midpoint of \(SP\) has the \(x\)-coordinate \(\dfrac{at^2+a}{2}\). This is its distance from the tangent at the vertex.
The radius is \(\dfrac{SP}{2}=\dfrac{at^2+a}{2}\), the same number. So the circle on \(SP\) touches the tangent at the vertex.
**Right angle.** \(M\) is \((-a,2at)\) and \(N\) is \(\left(-a,-\dfrac{2a}{t}\right)\). The slopes of \(SM\) and \(SN\) are \(-t\) and \(\dfrac1t\). Their product is \(-1\).
end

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

start: The cable of a bridge
The main cable of a hanging bridge has the shape of a parabola. An engineer fixes a straight beam between two points of the cable. Where is the middle of the beam, and how long is it?
end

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

proof: the slope, the point on the axis and the length
The equation was proved in the last lecture. Its slope is \(\dfrac{2}{t_1+t_2}\).
Put \(y=0\): \(2x+2at_1t_2=0\), so \(x=-at_1t_2\).
Length\(^2=a^2(t_1^2-t_2^2)^2+4a^2(t_1-t_2)^2=a^2(t_1-t_2)^2\left[(t_1+t_2)^2+4\right]\).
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

Draw two perpendicular lines through the vertex \(O\) and join the points \(P,Q\) where they meet the parabola again. Turn the pair of lines: the chord \(PQ\) moves, but one of its points stays.

thm: Chords that make \(90^\circ\) at the vertex
\(OP\perp OQ\) exactly when \(t_1t_2=-4\). All such chords pass through the fixed point \((4a,0)\).
end

proof: \(t_1t_2=-4\) and the fixed point
fig: l4a | Chords with a right angle at the vertex
The slope of \(OP\) is \(\dfrac{2at_1}{at_1^2}=\dfrac2{t_1}\), and the slope of \(OQ\) is \(\dfrac2{t_2}\).
\(OP\perp OQ\) exactly when \(\dfrac2{t_1}\cdot\dfrac2{t_2}=-1\), that is, \(t_1t_2=-4\).
The chord cuts the axis at \((-at_1t_2,0)=(4a,0)\). This does not depend on \(t_1\) or \(t_2\).
end

exq: JM20250123115 | The angle at the vertex

You can also join the vertex to the ends by homogenisation, as in Straight Lines. This works for every angle.

## The chord with a given midpoint

One point fixes the chord if the point is its middle. Let it be \(M(h,k)\).

thm: Chord with the midpoint \((h,k)\)
\[T=S_1:\qquad ky-2a(x+h)=k^2-4ah,\qquad\text{slope}=\frac{2a}{k}.\]
The point \((h,k)\) must be inside the parabola.
end

proof: slope \(\dfrac{2a}{k}\)
Let the ends be \((x_1,y_1)\) and \((x_2,y_2)\). Subtract \(y_2^2=4ax_2\) from \(y_1^2=4ax_1\): \((y_1-y_2)(y_1+y_2)=4a(x_1-x_2)\).
\(y_1+y_2=2k\), so the slope is \(\dfrac{y_1-y_2}{x_1-x_2}=\dfrac{4a}{2k}=\dfrac{2a}{k}\).
The chord is \(y-k=\dfrac{2a}{k}(x-h)\), that is, \(ky-k^2=2ax-2ah\).
Subtract \(2ah\) from both sides after moving the terms: \(ky-2a(x+h)=k^2-4ah\). The left side is \(T\) and the right side is \(S_1\).
end

The slope does not depend on \(h\). So parallel chords of slope \(m\) all have midpoints with \(k=\frac{2a}{m}\). These midpoints lie on a line parallel to the axis, called a **diameter** of the parabola.

fig: l4b | Parallel chords and their midpoints

exq: JA20170000111M11Q07 | Midpoint of a chord

ex: Midpoints of parallel chords
Find the locus of the midpoints of the chords of \(y^2=12x\) that are parallel to \(y=3x\).
sol:
\(a=3\) and \(m=3\).
\(k=\frac{2a}{m}=2\), so the locus is \(y=2\) (its part inside the parabola).
end

## Triangles inscribed in a parabola

Three points of a parabola form a triangle. Its area needs only the three parameters.

thm: Area of an inscribed triangle
\[\text{Area}=a^2\,|(t_1-t_2)(t_2-t_3)(t_3-t_1)|=\frac{1}{8a}|(y_1-y_2)(y_2-y_3)(y_3-y_1)|.\]
end

proof: the area
The corners are \((at_i^2,2at_i)\). The area is \(\dfrac12\left|\sum at_1^2(2at_2-2at_3)\right|=a^2\left|t_1^2(t_2-t_3)+t_2^2(t_3-t_1)+t_3^2(t_1-t_2)\right|\).
This expression is zero when two of the numbers are equal, so \((t_1-t_2)\), \((t_2-t_3)\), \((t_3-t_1)\) are factors. It has degree 3, so there is no other factor except a number, and comparing the terms \(t_1^2t_2\) gives \(-1\).
So the area is \(a^2|(t_1-t_2)(t_2-t_3)(t_3-t_1)|\).
\(t_i=\dfrac{y_i}{2a}\), so this is \(\dfrac{a^2}{8a^3}|(y_1-y_2)(y_2-y_3)(y_3-y_1)|\).
end

ex: Area from the parameters
Find the area of the triangle with the vertices \((0,0),(1,2),(9,6)\), which are points of \(y^2=4x\).
sol:
\(a=1\) and \(t=0,1,3\).
Area \(=|(0-1)(1-3)(3-0)|=6\).
end

exq: JM20260123210 | Equilateral triangle at the vertex

For \(y^2=4ax\) the side of this triangle is \(8\sqrt3\,a\).

fig: l4c | An equilateral triangle in the parabola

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

start: Why is a headlight so strong?
A small lamp sits at the focus of a curved mirror. All its light leaves the mirror in parallel rays. The reason is hidden in the tangent of the parabola.
end

## Three forms of the tangent

A tangent can be given by its slope, by its point of contact or by the parameter of this point.

thm: Tangents to \(y^2=4ax\)
- Slope \(m\): \(y=mx+\frac am\), contact at \(\left(\frac a{m^2},\frac{2a}m\right)\), \(m\ne0\).
- At \((x_1,y_1)\): \(yy_1=2a(x+x_1)\), written \(T=0\).
- At the point \(t\): \(ty=x+at^2\), slope \(\frac1t\).
- The tangents at \(t_1\) and \(t_2\) meet at \(\left(at_1t_2,\ a(t_1+t_2)\right)\).
end

proof: the four results
**Slope form.** \(y=mx+c\) touches \(y^2=4ax\) exactly when \(a=mc\) (last lecture). So \(c=\dfrac am\). The double root \(x=\dfrac{2a-mc}{m^2}=\dfrac{a}{m^2}\) gives the point of contact.
**Point form.** Differentiate \(y^2=4ax\): \(\dfrac{dy}{dx}=\dfrac{2a}{y}\). The tangent is \(y-y_1=\dfrac{2a}{y_1}(x-x_1)\), so \(yy_1-y_1^2=2ax-2ax_1\). With \(y_1^2=4ax_1\): \(yy_1=2a(x+x_1)\).
**Parametric form.** Put \(x_1=at^2,\ y_1=2at\): \(2aty=2a(x+at^2)\), so \(ty=x+at^2\).
**Meeting point.** Subtract \(t_1y=x+at_1^2\) and \(t_2y=x+at_2^2\): \((t_1-t_2)y=a(t_1^2-t_2^2)\), so \(y=a(t_1+t_2)\) and \(x=t_1y-at_1^2=at_1t_2\).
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

thm: Perpendicular tangents
These statements are the same:
- the tangents at \(P\) and \(Q\) are perpendicular;
- they meet on the directrix;
- \(PQ\) is a focal chord.
end

proof: the three statements are the same
fig: l5a | Perpendicular tangents
The tangents at \(t_1\) and \(t_2\) have the slopes \(\dfrac1{t_1}\) and \(\dfrac1{t_2}\). They are perpendicular exactly when \(t_1t_2=-1\).
They meet at a point with \(x=at_1t_2\). This is \(-a\), the directrix, exactly when \(t_1t_2=-1\).
\(PQ\) is a focal chord exactly when \(t_1t_2=-1\).
All three statements are the same condition.
end

exq: JM20210803215 | Where the tangents meet

## The chord of contact

Two tangents from an outside point touch the parabola at \(A\) and \(B\). The line \(AB\) is the **chord of contact**.

thm: Chord of contact and pair of tangents from \((h,k)\)
- Chord of contact: \(T=0\), that is, \(ky=2a(x+h)\).
- Pair of tangents: \(T^2=SS_1\), with \(S=y^2-4ax\) and \(S_1=k^2-4ah\).
end

proof: both equations
fig: l5b | The chord of contact
**Chord of contact.** The tangent at \(A(x_1,y_1)\) is \(yy_1=2a(x+x_1)\). It passes through \(P(h,k)\): \(ky_1=2a(h+x_1)\).
So \(A\) is on the line \(ky=2a(x+h)\). The same is true for \(B\). So this line is \(AB\).
**Pair of tangents.** Let \(Q(x,y)\) be a point of a tangent from \(P\). The point dividing \(PQ\) in the ratio \(\lambda:1\) is on the curve when \(S\lambda^2+2T\lambda+S_1=0\), as for the circle.
The line touches the curve, so the roots are equal: \(T^2=S\,S_1\).
end

The equation \(T=0\) is the tangent if the point is on the curve, and the chord of contact if it is outside.

exq: JM202207252102 | Triangle of two tangents and their chord

## Properties of the tangent
Let the tangent at \(P(at^2,2at)\) meet the axis at \(T\) and the tangent at the vertex at \(Y\). From \(ty=x+at^2\) we get \(T(-at^2,0)\) and \(Y(0,at)\).

fig: l5c | The tangent, the axis and the focus

1. \(ST=a+at^2=SP\). So triangle \(SPT\) is isosceles, and the tangent makes equal angles with \(SP\) and with the axis.
2. \(Y\) is the midpoint of \(PT\), so \(SY\perp PT\). The foot of the perpendicular from the focus to any tangent is on the tangent at the vertex.
3. The image of the focus in any tangent is on the directrix. It is the point \(M\), the foot of the perpendicular from \(P\) to the directrix.
4. The part of a tangent between the point of contact and the directrix makes \(90^\circ\) at the focus.

**Reflection property.** By (1), a ray that comes parallel to the axis is reflected to the focus. This is why the mirrors of telescopes and headlights are parabolic.

fig: l5d | Parallel rays meet at the focus

exn: AL-11M11-DY7-7 | Two tangents and the focus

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

start: One, two or three ways to the wall
Stand inside a parabolic wall and look for the directions in which you meet the wall at a right angle. At some places there is only one such direction, at others there are three. What is the border between them?
end

## The equation of a normal

The **normal** at a point of a curve is the line through this point perpendicular to the tangent.

thm: Normals to \(y^2=4ax\)
- At the point \(t\): \(y+tx=2at+at^3\), slope \(-t\).
- Slope \(m\): \(y=mx-2am-am^3\), foot \((am^2,-2am)\).
- At \((x_1,y_1)\): \(y-y_1=-\frac{y_1}{2a}(x-x_1)\).
end

proof: the three forms
The tangent at the point \(t\) has the slope \(\dfrac1t\). So the normal has the slope \(-t\).
It passes through \((at^2,2at)\): \(y-2at=-t(x-at^2)\), that is, \(y+tx=2at+at^3\).
Write \(m=-t\): \(y=mx-2am-am^3\). The foot \((at^2,2at)\) becomes \((am^2,-2am)\).
At \((x_1,y_1)\) the tangent has the slope \(\dfrac{2a}{y_1}\), so the normal has the slope \(-\dfrac{y_1}{2a}\).
end

exq: JM201304231P28 | Normals at the ends of the latus rectum

exq: IIT200004111Q02 | Normal with a given slope

## The normal and the axis
Let the normal at \(P(at^2,2at)\) meet the axis at \(G\). Put \(y=0\): \(x=2a+at^2\). So \(SG=a+at^2=SP\).

Together with \(ST=SP\) from the last lecture, \(S\) is the centre of a circle through \(P\), \(T\) and \(G\). If \(N\) is the foot of the perpendicular from \(P\) to the axis, then \(NG=2a\) for **every** point \(P\). This length is called the **subnormal**.

\(ST=SP=SG\), and the subnormal \(NG\) is always \(2a\).

fig: l6a | The points \(T\), \(N\) and \(G\) on the axis

exq: JM202108271104 | Tangent and normal at a point

## Where the normal meets the parabola again

A normal goes through the inside of the parabola and comes out at a second point.

thm: Normal chord
\[t_2=-t_1-\frac2{t_1}.\]
So \(|t_2|=|t_1|+\frac{2}{|t_1|}\ge2\sqrt2\).
end

proof: \(t_2=-t_1-\dfrac2{t_1}\)
fig: l6b | A normal meets the parabola again
The chord joining \(t_1\) and \(t_2\) has the slope \(\dfrac2{t_1+t_2}\). The normal at \(t_1\) has the slope \(-t_1\). They are the same line.
So \(\dfrac2{t_1+t_2}=-t_1\), that is, \(t_1+t_2=-\dfrac2{t_1}\).
\(t_1\) and \(\dfrac2{t_1}\) have the same sign, so \(|t_2|=|t_1|+\dfrac2{|t_1|}\). By AM \(\ge\) GM this is at least \(2\sqrt{2}\).
end

exq: JM20210901276 | Length of a normal chord

exq: JM201604101P76 | Where the normal meets the curve again

If the normals at \(t_1\) and \(t_2\) meet **on the parabola** at \(t_3\), then both satisfy \(t^2+t\,t_3+2=0\). So \(t_1t_2=2\) and \(t_3=-(t_1+t_2)\).

## How many normals pass through a point?

thm: Three normals from \((h,k)\)
Let the feet be \(P_1,P_2,P_3\) (the **conormal points**), with slopes \(m_1,m_2,m_3\).
- \(m_1+m_2+m_3=0,\quad m_1m_2+m_2m_3+m_3m_1=\frac{2a-h}{a},\quad m_1m_2m_3=-\frac ka\).
- The sum of the ordinates of the feet is 0, so the centroid of \(P_1P_2P_3\) is on the axis.
- From a point \((h,0)\) of the axis there are three different normals exactly when \(h>2a\).
- From \((h,k)\) there are three different normals exactly when \(27ak^2<4(h-2a)^3\).
end

proof: the cubic in \(m\)
fig: l6c | Three normals from \(A\)
The normal \(y=mx-2am-am^3\) passes through \((h,k)\) when \(am^3+(2a-h)m+k=0\).
This is a cubic in \(m\), so there are at most three normals and at least one. There is no \(m^2\) term. The relations between roots and coefficients give the first line of the result.
The ordinates of the feet are \(-2am_1,-2am_2,-2am_3\). Their sum is \(-2a(m_1+m_2+m_3)=0\).
For \((h,0)\): \(m(am^2+2a-h)=0\). One normal is the axis \((m=0)\). The two others are real and different from it only if \(h>2a\).
For \((h,k)\): the cubic \(f(m)=am^3+(2a-h)m+k\) has three different roots exactly when its greatest and least turning values have opposite signs.
\(f'(m)=0\) gives \(m^2=\dfrac{h-2a}{3a}\) (so \(h>2a\)). The turning values are \(k\mp\dfrac23(h-2a)\sqrt{\dfrac{h-2a}{3a}}\).
Their product is negative when \(k^2<\dfrac{4(h-2a)^3}{27a}\), that is, \(27ak^2<4(h-2a)^3\).
end

trick: Look at \(h\) first
If \(h\le2a\), only one normal can be drawn from \((h,k)\) to \(y^2=4ax\). Three different normals need \(h>2a\). And if there are three, the ordinates of their feet have the sum 0.
end

exq: IIT201104102Q51 | Normals through a point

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

start: How round is the path of the Earth?
The Earth moves around the sun on an ellipse, with the sun at one focus. In January we are about 5 million km closer to the sun than in July. Still the path looks like a circle. One number, the eccentricity, tells how round it is.
end

## The standard ellipse

An ellipse is a conic with \(0<e<1\). We choose the axes so that its equation becomes as simple as possible.

thm: Standard ellipse
\[\frac{x^2}{a^2}+\frac{y^2}{b^2}=1,\qquad b^2=a^2(1-e^2),\qquad e=\sqrt{1-\frac{b^2}{a^2}}\qquad(a>b>0).\]
end

proof: \(\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1\)
fig: l7a | The standard ellipse
Put the focus at \(S(ae,0)\) and take \(x=\dfrac ae\) as the directrix, with \(0<e<1\).
\(SP=e\cdot PM\) gives \((x-ae)^2+y^2=e^2\left(\dfrac ae-x\right)^2=(a-ex)^2\).
Multiply out: \(x^2-2aex+a^2e^2+y^2=a^2-2aex+e^2x^2\). The terms \(-2aex\) cancel.
So \(x^2(1-e^2)+y^2=a^2(1-e^2)\). Here \(1-e^2>0\).
Write \(b^2=a^2(1-e^2)\) and divide by it: \(\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1\).
end

The equation has only even powers of \(x\) and \(y\). So the curve is symmetric about both axes. This means that there is a second focus \(S'(-ae,0)\) with the directrix \(x=-\frac ae\).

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

The same major axis with \(e=0.3\), \(e=0.7\) and \(e=0.95\).

fig: l7b | \(e=0.3\), \(e=0.7\) and \(e=0.95\)

trick: Divide the latus rectum by the major axis
\[\frac{\text{latus rectum}}{\text{major axis}}=\frac{2b^2/a}{2a}=\frac{b^2}{a^2}=1-e^2.\]
So a question that gives a relation between these two lengths gives \(e\) in one line.
end

exq: NDA20240421065 | Eccentricity from an angle

exq: JM20240130184 | Eccentricity from the minor axis

## When the major axis is vertical
If the number under \(y^2\) is larger, the foci are on the \(y\)-axis. All formulas stay the same, but \(a\) and \(b\) change places. For \(\frac{x^2}{a^2}+\frac{y^2}{b^2}=1\) with \(b>a\):

- \(a^2=b^2(1-e^2)\), foci \((0,\pm be)\), directrices \(y=\pm\frac be\);
- latus rectum \(\frac{2a^2}b\).

It is safe to remember: \(e^2=1-\frac{\text{smaller}}{\text{larger}}\), and the latus rectum is \(\frac{2\cdot\text{smaller}}{\sqrt{\text{larger}}}\), where "smaller" and "larger" are the two numbers under \(x^2\) and \(y^2\).

fig: l7c | An ellipse with a vertical major axis

exq: JM20260402110 | A vertical major axis

note: Look before you use a formula
Many mistakes come from \(e^2=1-\frac{b^2}{a^2}\) with \(b>a\). It would give a negative number. First compare the two denominators.
end

## Shifted ellipses
If the centre is \((h,k)\), the equation is \(\frac{(x-h)^2}{a^2}+\frac{(y-k)^2}{b^2}=1\). Complete both squares, then move all points by \((h,k)\).

exq: JM202207271101 | Completing two squares

## Finding an ellipse
The standard ellipse has two unknowns, \(a^2\) and \(b^2\), so you need two facts. If two points are given, write the ellipse as \(Ax^2+By^2=1\). Then the equations are linear.

exq: JM20210803214 | A point and the foci are given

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

start: Draw an ellipse with a string
Push two pins into a board, tie a loose string to them, and pull it tight with a pencil. Move the pencil around. Why is this curve an ellipse? And what does the length of the string tell you?
end

## The two focal distances

How far is a point of the ellipse from the two foci? The directrices give the answer without a square root.

thm: Focal distances
\[SP=a-ex,\qquad S'P=a+ex,\qquad SP+S'P=2a.\]
The sum of the focal distances is the same for all points of the ellipse. It is the length of the major axis.
end

proof: the sum is \(2a\)
fig: l8a | The string of length \(2a\)
Let \(P(x,y)\) be on the ellipse. Its distance from the directrix \(x=\dfrac ae\) is \(\dfrac ae-x\).
So \(SP=e\left(\dfrac ae-x\right)=a-ex\).
The other focus \(S'\) has the directrix \(x=-\dfrac ae\), so \(S'P=e\left(x+\dfrac ae\right)=a+ex\).
Add: \(SP+S'P=2a\).
end

This gives a second definition: an ellipse is the locus of a point whose distances from two fixed points have a constant sum. The sum must be larger than the distance between the fixed points.

exq: JM20250124108 | Product of the focal distances

exq: JM20200905191 | Sum of the focal distances

The product is \(SP\cdot S'P=a^2-e^2x^2\). It is greatest at the ends of the minor axis (\(x=0\)), where it is \(a^2\). It is least at the vertices (\(x=\pm a\)), where it is \(a^2-a^2e^2=b^2\).

## The auxiliary circle and the eccentric angle
The circle on the major axis as diameter, \(x^2+y^2=a^2\), is the **auxiliary circle**. Take a point \(Q(a\cos\theta,a\sin\theta)\) of it and go vertically down to the ellipse. Put \(x=a\cos\theta\) in the ellipse: \(y=b\sin\theta\).

def: Eccentric angle
Every point of the ellipse is \(P(a\cos\theta,\ b\sin\theta)\). The angle \(\theta\) is the **eccentric angle** of \(P\). It is the angle of the point \(Q\) of the auxiliary circle above \(P\).
end

\(P\) on the ellipse and \(Q\) on the auxiliary circle. The angle \(\theta\) belongs to \(OQ\), not to \(OP\).

fig: l8b | The auxiliary circle and the angle \(\theta\)

For the same \(x\) the ordinates are in the ratio \(PN:QN=b:a\). So the ellipse is the auxiliary circle pressed together in the ratio \(b:a\). This gives its area at once: \(\pi a^2\cdot\frac ba=\pi ab\).

exq: JA20220000111M11Q18 | Ellipse and auxiliary circle

note: \(\theta\) is not the angle of \(OP\)
The slope of \(OP\) is \(\frac{b\sin\theta}{a\cos\theta}=\frac ba\tan\theta\). It is \(\tan\theta\) only for a circle.
end

## The triangle \(SPS'\)

\(P\) and the two foci form a triangle. Two of its sides have the constant sum \(2a\).

thm: Triangle \(SPS'\)
- Perimeter \(2a(1+e)\).
- Area \(=ae|y|=b^2\tan\frac{\varphi}2\), where \(\varphi=\angle SPS'\).
- \(\varphi\) is greatest when \(P\) is an end of the minor axis.
- If \(\angle PSS'=\alpha\) and \(\angle PS'S=\beta\), then \(\tan\frac\alpha2\tan\frac\beta2=\frac{1-e}{1+e}\).
end

proof: the perimeter, the area and the angle
fig: l8c | The triangle \(SPS'\)
**Perimeter.** \(SP+S'P+SS'=2a+2ae\).
**Area with \(y\).** The base is \(SS'=2ae\) and the height is \(|y|\), so the area is \(ae|y|\).
**Area with \(\varphi\).** Let \(p,q\) be the focal distances. The cosine rule: \(4a^2e^2=p^2+q^2-2pq\cos\varphi=(p+q)^2-2pq(1+\cos\varphi)\).
With \(p+q=2a\): \(pq=\dfrac{2a^2(1-e^2)}{1+\cos\varphi}=\dfrac{2b^2}{1+\cos\varphi}\).
Area \(=\frac12pq\sin\varphi=b^2\,\dfrac{\sin\varphi}{1+\cos\varphi}=b^2\tan\dfrac\varphi2\).
**Greatest angle.** \(b^2\tan\dfrac\varphi2=ae|y|\) is greatest when \(|y|=b\).
**The last formula.** With the half perimeter \(s=a+ae\), \(\tan\dfrac\alpha2\tan\dfrac\beta2=\dfrac{s-SS'}{s}=\dfrac{a-ae}{a+ae}=\dfrac{1-e}{1+e}\).
end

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

proof: \(\dfrac1{SP}+\dfrac1{SQ}=\dfrac{2a}{b^2}\)
Let the chord make the angle \(\theta\) with the major axis, and let \(S=(ae,0)\). For \(P\) at the distance \(r\) from \(S\), \(x=ae+r\cos\theta\).
\(SP=a-ex\) gives \(r=a-ae^2-er\cos\theta\), so \(r=\dfrac{a(1-e^2)}{1+e\cos\theta}\) and \(\dfrac1{SP}=\dfrac{1+e\cos\theta}{a(1-e^2)}\).
\(Q\) is in the opposite direction, \(\theta+180^\circ\): \(\dfrac1{SQ}=\dfrac{1-e\cos\theta}{a(1-e^2)}\).
Add: \(\dfrac{2}{a(1-e^2)}=\dfrac{2a}{a^2(1-e^2)}=\dfrac{2a}{b^2}\).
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

start: Squash a circle
Draw a circle on a rubber sheet and press the sheet together in one direction. The circle becomes an ellipse. Midpoints stay midpoints and parallel lines stay parallel. This is why so many facts on chords pass from the circle to the ellipse.
end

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

proof: the chord, and the chord through the focus
The equation is of the first degree, so it is a line. Put \(x=a\cos\alpha,\ y=b\sin\alpha\): the left side is \(\cos\left(\alpha-\dfrac{\alpha+\beta}2\right)=\cos\dfrac{\alpha-\beta}2\). So it passes through the first point.
In the same way it passes through the second point. So it is the chord.
Put \((ae,0)\): \(e=\dfrac{\cos\frac{\alpha-\beta}2}{\cos\frac{\alpha+\beta}2}\).
\(\dfrac{e-1}{e+1}=\dfrac{\cos\frac{\alpha-\beta}2-\cos\frac{\alpha+\beta}2}{\cos\frac{\alpha-\beta}2+\cos\frac{\alpha+\beta}2}=\dfrac{2\sin\frac\alpha2\sin\frac\beta2}{2\cos\frac\alpha2\cos\frac\beta2}=\tan\dfrac\alpha2\tan\dfrac\beta2\).
end

ex: A chord from the angles
Find the chord of \(\frac{x^2}{16}+\frac{y^2}9=1\) that joins the points with the eccentric angles \(\frac\pi3\) and \(\frac{2\pi}3\).
sol:
\(\frac{\alpha+\beta}2=\frac\pi2\) and \(\frac{\alpha-\beta}2=-\frac\pi6\).
\(\frac x4\cdot0+\frac y3\cdot1=\frac{\sqrt3}2\).
The chord is \(y=\frac{3\sqrt3}2\).
end

## The chord with a given midpoint

Let \(M(h,k)\) be the midpoint of a chord.

thm: Chord with the midpoint \((h,k)\)
\[T=S_1:\qquad\frac{hx}{a^2}+\frac{ky}{b^2}=\frac{h^2}{a^2}+\frac{k^2}{b^2},\qquad\text{slope}=-\frac{b^2h}{a^2k}.\]
Remember it as: (slope of the chord) \(\times\) (slope of \(OM\)) \(=-\frac{b^2}{a^2}\).
end

proof: slope \(-\dfrac{b^2h}{a^2k}\)
Let the ends be \((x_1,y_1)\) and \((x_2,y_2)\). Subtract their two equations: \(\dfrac{(x_1-x_2)(x_1+x_2)}{a^2}+\dfrac{(y_1-y_2)(y_1+y_2)}{b^2}=0\).
\(x_1+x_2=2h\) and \(y_1+y_2=2k\). So \(\dfrac{y_1-y_2}{x_1-x_2}=-\dfrac{b^2h}{a^2k}\).
The chord is \(y-k=-\dfrac{b^2h}{a^2k}(x-h)\). Multiply by \(\dfrac{k}{b^2}\) and collect: \(\dfrac{hx}{a^2}+\dfrac{ky}{b^2}=\dfrac{h^2}{a^2}+\dfrac{k^2}{b^2}\).
Subtract 1 from both sides: \(T=S_1\).
end

trick: Slope first
The chord with the midpoint \((h,k)\) has the slope \(-\dfrac{b^2h}{a^2k}\). With this slope and the point \((h,k)\) you can write the chord at once. For a hyperbola the minus sign goes away.
end

exq: JM20240127186 | Length from the midpoint

## Diameters
Take all chords of slope \(m\). Their midpoints satisfy \(-\frac{b^2h}{a^2k}=m\), so they lie on the line \(y=-\frac{b^2}{a^2m}x\) through the centre. This line is the **diameter** that bisects these chords.

Two diameters are **conjugate** if each bisects the chords parallel to the other. Their slopes satisfy \(m_1m_2=-\frac{b^2}{a^2}\). If one ends at the eccentric angle \(\theta\), the other ends at \(\theta+\frac\pi2\).

thm: Conjugate semi-diameters \(CP,CD\)
- \(CP^2+CD^2=a^2+b^2\).
- The tangents at the four ends form a parallelogram of area \(4ab\).
end

proof: the sum of squares and the area
fig: l9a | Conjugate diameters
Let \(P(a\cos\theta,b\sin\theta)\). The slope of \(CP\) is \(\dfrac ba\tan\theta\). The conjugate slope is \(-\dfrac{b^2}{a^2}\cdot\dfrac{a}{b\tan\theta}=-\dfrac ba\cot\theta\), which belongs to \(D(-a\sin\theta,b\cos\theta)\).
\(CP^2+CD^2=a^2(\cos^2\theta+\sin^2\theta)+b^2(\sin^2\theta+\cos^2\theta)=a^2+b^2\).
The tangent at \(P\) is parallel to \(CD\), and the tangent at \(D\) is parallel to \(CP\). So the parallelogram has sides \(2CP\) and \(2CD\), and its area is 8 times the area of triangle \(CPD\).
Area of \(CPD=\frac12|a\cos\theta\cdot b\cos\theta+b\sin\theta\cdot a\sin\theta|=\frac12ab\). So the area is \(4ab\).
end

ex: Midpoints of parallel chords
Find the locus of the midpoints of the chords of \(\frac{x^2}9+\frac{y^2}4=1\) with slope 1.
sol:
\(-\frac{4h}{9k}=1\), so \(4h+9k=0\).
The locus is the part of \(4x+9y=0\) inside the ellipse.
end

## A right angle at the centre

Turn a right angle around the centre of the ellipse. Its sides cut the curve at \(P\) and \(Q\). Something stays constant.

thm: Perpendicular lines from the centre
\[\frac1{OP^2}+\frac1{OQ^2}=\frac1{a^2}+\frac1{b^2}.\]
If \(d\) is the distance of the chord \(PQ\) from \(O\), then also \(\frac1{d^2}=\frac1{a^2}+\frac1{b^2}\). So all such chords touch one fixed circle.
end

proof: the sum is constant
fig: l9b | Chords with a right angle at the centre
Let \(OP=r_1\) make the angle \(\theta\) with the \(x\)-axis. Then \(P=(r_1\cos\theta,r_1\sin\theta)\) is on the ellipse, so \(\dfrac1{r_1^2}=\dfrac{\cos^2\theta}{a^2}+\dfrac{\sin^2\theta}{b^2}\).
For \(Q\) the angle is \(\theta+90^\circ\): \(\dfrac1{r_2^2}=\dfrac{\sin^2\theta}{a^2}+\dfrac{\cos^2\theta}{b^2}\).
Add: \(\dfrac1{OP^2}+\dfrac1{OQ^2}=\dfrac1{a^2}+\dfrac1{b^2}\).
In the right triangle \(OPQ\) the altitude is \(d=\dfrac{OP\cdot OQ}{PQ}\), so \(\dfrac1{d^2}=\dfrac{OP^2+OQ^2}{OP^2\cdot OQ^2}=\dfrac1{OP^2}+\dfrac1{OQ^2}\).
So \(d\) is constant: every such chord touches the circle with centre \(O\) and radius \(d\).
end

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

npown:
L2 | A focal chord of the ellipse \(\frac{x^2}{4}+\frac{y^2}{3}=1\) makes an angle of \(60^\circ\) with the major axis. Find its length. || \(\frac{16}{5}\)
L2 | Find the locus of the midpoints of the chords of the ellipse \(\frac{x^2}{9}+\frac{y^2}{4}=1\) which have slope \(1\). || \(4x+9y=0\)
end

# 10 | Ellipse: Tangents and Normals
tag: star
> Write tangents and normals in all forms.
> Find tangents from a point, and use the director circle.
> Use the feet of perpendiculars from the foci and the reflection property.

start: The whispering gallery
In some old halls with an elliptic roof, a person at one focus speaks softly, and a person at the other focus, many metres away, hears every word. The people between them hear nothing. The tangent explains it.
end

## The tangent
In the last lecture the line \(y=mx+c\) touched the ellipse when \(c^2=a^2m^2+b^2\). The rule \(T=0\) gives the tangent at a point.

thm: Tangents to \(\frac{x^2}{a^2}+\frac{y^2}{b^2}=1\)
- Slope \(m\): \(y=mx\pm\sqrt{a^2m^2+b^2}\). The line \(y=mx+c\) touches at \(\left(-\frac{a^2m}c,\frac{b^2}c\right)\).
- At \((x_1,y_1)\): \(\frac{xx_1}{a^2}+\frac{yy_1}{b^2}=1\).
- At the eccentric angle \(\theta\): \(\frac xa\cos\theta+\frac yb\sin\theta=1\).
- The line \(\ell x+my+n=0\) is a tangent when \(a^2\ell^2+b^2m^2=n^2\).
end

proof: the four forms
**Slope.** \(y=mx+c\) touches when \(c^2=a^2m^2+b^2\) (last lecture). The double root of the quadratic is \(x=-\dfrac{a^2mc}{a^2m^2+b^2}=-\dfrac{a^2m}{c}\), and \(y=mx+c=\dfrac{c^2-a^2m^2}{c}=\dfrac{b^2}{c}\).
**Point.** Differentiate: \(\dfrac{2x}{a^2}+\dfrac{2y}{b^2}\dfrac{dy}{dx}=0\), so the slope is \(-\dfrac{b^2x_1}{a^2y_1}\). Then \(\dfrac{xx_1}{a^2}+\dfrac{yy_1}{b^2}=\dfrac{x_1^2}{a^2}+\dfrac{y_1^2}{b^2}=1\).
**Angle.** Put \(x_1=a\cos\theta,\ y_1=b\sin\theta\).
**General line.** \(\ell x+my+n=0\) is \(y=-\dfrac\ell mx-\dfrac nm\). The condition becomes \(\dfrac{n^2}{m^2}=\dfrac{a^2\ell^2}{m^2}+b^2\), that is, \(n^2=a^2\ell^2+b^2m^2\).
end

There are always **two** parallel tangents for a given slope, one on each side of the centre.

trick: Where the tangent cuts the axes
The tangent at \((x_1,y_1)\) meets the axes at \(\left(\frac{a^2}{x_1},0\right)\) and \(\left(0,\frac{b^2}{y_1}\right)\). The least area that a tangent forms with the axes is \(ab\).
end

exq: JM20260121209 | A given tangent line

exq: JM20210804213 | Tangent and area with the axes

## Tangents from a point
\(y=mx+c\) passes through \((h,k)\) when \(c=k-mh\). With \(c^2=a^2m^2+b^2\) we get
\[(h^2-a^2)m^2-2hk\,m+(k^2-b^2)=0.\]
Its roots are the slopes of the two tangents. The chord of contact is \(T=0\), and the pair of tangents is \(T^2=SS_1\), as for every conic.

exq: IIT201004112Q34 | Points of contact from an outside point

From where do we see the ellipse at a right angle?

thm: Director circle
The points from which the two tangents to the ellipse are perpendicular form the circle
\[x^2+y^2=a^2+b^2.\]
end

proof: \(h^2+k^2=a^2+b^2\)
fig: l10a | The director circle
The slopes of the tangents from \((h,k)\) are the roots of \((h^2-a^2)m^2-2hk\,m+(k^2-b^2)=0\).
They are perpendicular when \(m_1m_2=-1\): \(\dfrac{k^2-b^2}{h^2-a^2}=-1\).
So \(k^2-b^2=a^2-h^2\), that is, \(h^2+k^2=a^2+b^2\).
At the four points \((\pm a,\pm b)\) one tangent is vertical and the other is horizontal. They are on the circle as well.
end

exn: BB-20-1-010 | Angle between two tangents

## The normal

The normal is perpendicular to the tangent at the point of contact.

thm: Normals to \(\frac{x^2}{a^2}+\frac{y^2}{b^2}=1\)
- At \((x_1,y_1)\): \(\frac{a^2x}{x_1}-\frac{b^2y}{y_1}=a^2-b^2\).
- At \(\theta\): \(ax\sec\theta-by\operatorname{cosec}\theta=a^2-b^2\).
- Slope \(m\): \(y=mx\mp\frac{m(a^2-b^2)}{\sqrt{a^2+b^2m^2}}\).
end

proof: the three forms
The tangent at \((x_1,y_1)\) has the slope \(-\dfrac{b^2x_1}{a^2y_1}\), so the normal has the slope \(\dfrac{a^2y_1}{b^2x_1}\).
\(y-y_1=\dfrac{a^2y_1}{b^2x_1}(x-x_1)\). Divide by \(y_1\) and multiply by \(b^2\): \(\dfrac{b^2y}{y_1}-b^2=\dfrac{a^2x}{x_1}-a^2\).
So \(\dfrac{a^2x}{x_1}-\dfrac{b^2y}{y_1}=a^2-b^2\). Put \(x_1=a\cos\theta,\ y_1=b\sin\theta\) for the second form.
For the slope \(m\): \(m=\dfrac{a\sin\theta}{b\cos\theta}\), so \(\tan\theta=\dfrac{bm}{a}\), \(\cos\theta=\pm\dfrac{a}{\sqrt{a^2+b^2m^2}}\), \(\sin\theta=\pm\dfrac{bm}{\sqrt{a^2+b^2m^2}}\). The normal at \(\theta\) becomes \(y=mx-\dfrac{(a^2-b^2)\sin\theta}{b}\), which is the third form.
end

exq: JM201704020P70 | Normal at a point

exq: JM20200906289 | A normal through an end of the minor axis

## Properties of tangent and normal
Let the normal at \(P(x_1,y_1)\) meet the major axis at \(G\). Put \(y=0\): \(x=\frac{(a^2-b^2)x_1}{a^2}=e^2x_1\). Then
\[SG=ae-e^2x_1=e\cdot SP,\qquad S'G=e\cdot S'P.\]
So \(\frac{SG}{S'G}=\frac{SP}{S'P}\). By the angle bisector theorem \(PG\) bisects \(\angle SPS'\).

The normal at \(P\) bisects \(\angle SPS'\). The tangent makes equal angles with \(SP\) and \(S'P\).

fig: l10b | The normal bisects \(\angle SPS'\)

**Reflection property.** A ray that leaves one focus is reflected by the ellipse to the other focus. In a "whispering gallery" with an elliptic roof you can hear at one focus what is said softly at the other.

thm: Perpendiculars from the foci to a tangent
- Their feet are on the auxiliary circle \(x^2+y^2=a^2\).
- The product of their lengths is \(b^2\).
end

proof: the feet and the product
fig: l10c | The feet \(Y\) and \(Y'\)
**Feet.** The tangent of slope \(m\) is \(y-mx=\pm\sqrt{a^2m^2+b^2}\). The perpendicular from \((\pm ae,0)\) to it is \(x+my=\pm ae\).
The foot satisfies both. Square and add: \((1+m^2)(x^2+y^2)=a^2m^2+b^2+a^2e^2\).
\(b^2+a^2e^2=a^2\), so the right side is \(a^2(1+m^2)\) and \(x^2+y^2=a^2\).
**Product.** For the tangent \(\dfrac xa\cos\theta+\dfrac yb\sin\theta=1\) let \(D^2=\dfrac{\cos^2\theta}{a^2}+\dfrac{\sin^2\theta}{b^2}\). The distances of the foci are \(\dfrac{1-e\cos\theta}D\) and \(\dfrac{1+e\cos\theta}D\), and their product is \(\dfrac{1-e^2\cos^2\theta}{D^2}\).
\(b^2D^2=(1-e^2)\cos^2\theta+\sin^2\theta=1-e^2\cos^2\theta\). So the product is \(b^2\).
end

exq: JM20210826112 | Foci and a tangent

note: Plus and minus
- Ellipse: \(c^2=a^2m^2+b^2\), with **plus**.
- Hyperbola: \(c^2=a^2m^2-b^2\), with **minus**.

The director circle changes in the same way.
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

start: How ships found their way
Two radio stations send a signal at the same moment. A ship measures which signal comes first and by how much. All places with the same time difference lie on one curve: a branch of a hyperbola. A second pair of stations gives the position.
end

## The standard hyperbola

A hyperbola is a conic with \(e>1\). One sign changes, and the curve gets a completely new shape.

thm: Standard hyperbola
\[\frac{x^2}{a^2}-\frac{y^2}{b^2}=1,\qquad b^2=a^2(e^2-1),\qquad e=\sqrt{1+\frac{b^2}{a^2}}.\]
end

proof: \(\dfrac{x^2}{a^2}-\dfrac{y^2}{b^2}=1\)
fig: l11a | The standard hyperbola
Take the focus \(S(ae,0)\) and the directrix \(x=\dfrac ae\), as for the ellipse, but now \(e>1\).
\(SP=e\cdot PM\) gives \((x-ae)^2+y^2=(ex-a)^2\). Multiply out and cancel \(-2aex\): \(x^2(e^2-1)-y^2=a^2(e^2-1)\).
\(e^2-1\) is positive. Write \(b^2=a^2(e^2-1)\) and divide by it: \(\dfrac{x^2}{a^2}-\dfrac{y^2}{b^2}=1\).
\(e^2=1+\dfrac{b^2}{a^2}\).
end

From \(\frac{x^2}{a^2}=1+\frac{y^2}{b^2}\ge1\) we see that there is no point with \(-a<x<a\). The curve has **two branches**, one on each side.

def: Parts of the hyperbola
- **Centre** \((0,0)\), **vertices** \((\pm a,0)\).
- **Transverse axis:** the segment of length \(2a\) that joins the vertices. **Conjugate axis:** the segment of length \(2b\) from \((0,-b)\) to \((0,b)\). It does not meet the curve.
- **Foci** \((\pm ae,0)\), with \((ae)^2=a^2+b^2\).
- **Directrices** \(x=\pm\frac ae\).
- **Latus rectum:** length \(\frac{2b^2}a\), ends \(\left(\pm ae,\pm\frac{b^2}a\right)\).
end

Here \(b\) may be smaller than, equal to or larger than \(a\). The sign decides, not the size: \(a^2\) is always the number under the **positive** term.

trick: Values of \(e\) to recognise
From \(e^2=1+\frac{b^2}{a^2}\):
- \(e=\sqrt2\) means \(b=a\).
- \(e=2\) means \(b=\sqrt3\,a\).
- \(\frac{\text{latus rectum}}{\text{transverse axis}}=e^2-1\).
end

exq: JM20250402110 | Focus and directrix are given

exq: KCET20180418087 | From foci and eccentricity

exq: JM20260406111 | Eccentricity from an equation

A useful parametric form is \((a\sec\theta,\ b\tan\theta)\), because \(\sec^2\theta-\tan^2\theta=1\).

## The conjugate hyperbola
The hyperbola \(\frac{y^2}{b^2}-\frac{x^2}{a^2}=1\) has the transverse and the conjugate axis exchanged. It is the **conjugate** of \(\frac{x^2}{a^2}-\frac{y^2}{b^2}=1\). It opens up and down. Its foci are \((0,\pm be')\) with \((be')^2=a^2+b^2\), and its latus rectum is \(\frac{2a^2}b\).

thm: Eccentricities of conjugate hyperbolas
\[\frac1{e^2}+\frac1{e'^2}=1.\]
end

proof: the sum is 1
fig: l11b | A hyperbola and its conjugate
For \(\dfrac{x^2}{a^2}-\dfrac{y^2}{b^2}=1\): \(e^2=1+\dfrac{b^2}{a^2}=\dfrac{a^2+b^2}{a^2}\), so \(\dfrac1{e^2}=\dfrac{a^2}{a^2+b^2}\).
For the conjugate hyperbola \(a\) and \(b\) change places: \(\dfrac1{e'^2}=\dfrac{b^2}{a^2+b^2}\).
Add: \(\dfrac{a^2+b^2}{a^2+b^2}=1\).
end

exq: NDA20210418064 | A hyperbola that opens up and down

## The rectangular hyperbola
If \(a=b\), the hyperbola is \(x^2-y^2=a^2\). It is called **rectangular** or equilateral. Then \(e=\sqrt{1+1}=\sqrt2\), whatever \(a\) is. Its latus rectum is \(2a\), equal to the transverse axis.

The larger \(e\) is, the more the branches open.

The same vertices with \(e=1.1\), \(e=\sqrt2\) and \(e=2.2\).

fig: l11c | \(e=1.1\), \(e=\sqrt2\) and \(e=2.2\)

## Shifted hyperbolas and families

exq: JM20230131296 | A centre that is not the origin

exq: JM201901102P76 | Ellipse or hyperbola?

note: Do not mix the two relations
- Ellipse: \((ae)^2=a^2-b^2\).
- Hyperbola: \((ae)^2=a^2+b^2\).

For the hyperbola the focus is always farther out than the vertex.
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

start: The thunder and two friends
Two friends stand 2 km apart and hear the same thunder, one of them 3 seconds before the other. They do not know where the lightning was, but they know a curve on which it was. What is constant on this curve?
end

## Focal distances

For the ellipse the sum of the focal distances was constant. What happens here?

thm: Focal distances
For every point \(P\) of \(\frac{x^2}{a^2}-\frac{y^2}{b^2}=1\) the two focal distances are \(e|x|-a\) and \(e|x|+a\). So
\[|SP-S'P|=2a.\]
end

proof: the difference is \(2a\)
fig: l12a | The focal distances of \(P\)
Let \(P(x,y)\) be on the right branch, so \(x\ge a\). Its distances from the directrices are \(x-\dfrac ae\) and \(x+\dfrac ae\).
\(SP=e\left(x-\dfrac ae\right)=ex-a\) and \(S'P=e\left(x+\dfrac ae\right)=ex+a\). So \(S'P-SP=2a\).
On the left branch \(x\) is negative and the two foci change their roles: \(SP-S'P=2a\).
end

So a hyperbola is the locus of a point whose distances from two fixed points have a constant **difference**. This difference must be smaller than the distance between the fixed points.

exq: JM20250404204 | Sum and product of the focal distances

ex: A hyperbola from its foci
The distances of a point from \((5,0)\) and \((-5,0)\) differ by 8. Find its locus.
sol:
\(2a=8\) and \(ae=5\), so \(a=4\) and \(b^2=25-16=9\).
\(\frac{x^2}{16}-\frac{y^2}9=1\).
end

The product of the focal distances is \(e^2x^2-a^2\). With \(x^2=a^2+\frac{a^2y^2}{b^2}\) you can also write it with the distance from the centre: \(SP\cdot S'P=OP^2-a^2+b^2\).

## The triangle \(SPS'\)

Let \(\angle SPS'=\varphi\). The area of the triangle needs only \(b\) and this angle.

thm: Area of \(SPS'\)
\[\text{Area}=ae\,|y|=b^2\cot\frac\varphi2.\]
end

proof: \(b^2\cot\dfrac\varphi2\)
The base is \(2ae\) and the height is \(|y|\), so the area is \(ae|y|\).
Let \(p,q\) be the focal distances, \(|p-q|=2a\). The cosine rule: \(4a^2e^2=(p-q)^2+2pq(1-\cos\varphi)=4a^2+2pq(1-\cos\varphi)\).
So \(pq=\dfrac{2a^2(e^2-1)}{1-\cos\varphi}=\dfrac{2b^2}{1-\cos\varphi}\).
Area \(=\frac12pq\sin\varphi=b^2\,\dfrac{\sin\varphi}{1-\cos\varphi}=b^2\cot\dfrac\varphi2\).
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

A chord of one branch (red) and a chord that joins the two branches (green).

fig: l12b | Two kinds of chords

ex: Length of a chord
Find the length of the chord that \(y=x+1\) cuts from \(3x^2-y^2=3\).
sol:
\(3x^2-(x+1)^2=3\), so \(x^2-x-2=0\) and \(x=2\) or \(x=-1\).
The points are \((2,3)\) and \((-1,0)\), one on each branch.
Length \(=\sqrt{9+9}=3\sqrt2\).
end

## The chord with a given midpoint

The method is the same as for the ellipse. Only one sign changes.

thm: Chord with the midpoint \((h,k)\)
\[T=S_1:\qquad\frac{hx}{a^2}-\frac{ky}{b^2}=\frac{h^2}{a^2}-\frac{k^2}{b^2},\qquad\text{slope}=\frac{b^2h}{a^2k}.\]
So (slope of the chord) \(\times\) (slope of \(OM\)) \(=\frac{b^2}{a^2}\).
end

proof: slope \(\dfrac{b^2h}{a^2k}\)
Subtract the equations of the two ends: \(\dfrac{(x_1-x_2)\cdot2h}{a^2}-\dfrac{(y_1-y_2)\cdot2k}{b^2}=0\).
So the slope is \(\dfrac{y_1-y_2}{x_1-x_2}=\dfrac{b^2h}{a^2k}\).
\(y-k=\dfrac{b^2h}{a^2k}(x-h)\) becomes \(\dfrac{hx}{a^2}-\dfrac{ky}{b^2}=\dfrac{h^2}{a^2}-\dfrac{k^2}{b^2}\). Subtract 1 from both sides: \(T=S_1\).
end

exn: AL-11M11-DY20-1 | Chord from its midpoint

## Special chords
**A double ordinate** is a chord perpendicular to the transverse axis. If its upper end is \((x,y)\), its length is \(2y\).

exq: JM20260404211 | A chord perpendicular to the axis

fig: l12c | A double ordinate \(PQ\)

**A right angle at the centre.** For \(OP\perp OQ\) the proof is the same as for the ellipse, with a minus sign:
\[\frac1{OP^2}+\frac1{OQ^2}=\frac1{a^2}-\frac1{b^2}=\frac1{d^2},\]
where \(d\) is the distance of \(PQ\) from the centre. Such chords exist only if \(b>a\).

exn: BB-21-1-008 | A right angle at the centre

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

npown:
L1 | Find the equation of the chord of the hyperbola \(x^2-y^2=4\) whose midpoint is \((3,1)\). || \(3x-y=8\)
L1 | Find the equation of the chord of contact of the tangents from \((1,1)\) to the hyperbola \(\frac{x^2}{4}-y^2=1\). || \(x-4y=4\)
L1 | Find the length of the chord which the hyperbola \(x^2-y^2=16\) cuts off on the line \(x=5\). || \(6\)
L2 | Find the midpoint of the chord which the hyperbola \(x^2-y^2=9\) cuts off on the line \(2x-y=9\). || \((6,3)\)
L2 | Find the slope of the chord of the hyperbola \(\frac{x^2}{16}-\frac{y^2}{9}=1\) whose midpoint is \((8,3)\). || \(\frac32\)
L2 | Find the locus of the midpoints of the chords of the hyperbola \(x^2-y^2=1\) which have slope \(2\). || \(x=2y\)
L2 | The chord of contact of the tangents from \(P\) to the hyperbola \(x^2-y^2=4\) is the line \(x=4\). Find \(P\). || \((1,0)\)
L2 | Find the locus of the midpoints of the chords of the hyperbola \(x^2-y^2=a^2\) which pass through the point \((2a,0)\). || \(x^2-y^2=2ax\)
L2 | Find the equation of the chord of the hyperbola \(xy=4\) whose midpoint is \((3,2)\). || \(2x+3y=12\)
L3 | A chord of the hyperbola \(\frac{x^2}{4}-\frac{y^2}{12}=1\) subtends a right angle at the centre. Find its distance from the centre. || \(\sqrt6\)
end

# 13 | Hyperbola: Tangents and Asymptotes
tag: star
> Write tangents and normals of a hyperbola.
> Find the asymptotes and use their properties.
> Work with the rectangular hyperbola \(xy=c^2\).

start: The lines that are never reached
Walk along a hyperbola. A straight line comes closer and closer to you, but you never reach it. Every tangent cuts off a triangle from two such lines, and all these triangles have the same area.
end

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

proof: the formulas follow from the ellipse
The equation of the hyperbola is that of the ellipse with \(-b^2\) in place of \(b^2\). All steps of the ellipse used only algebra, so they stay true after this change.
Slope form: \(c^2=a^2m^2+b^2\) becomes \(c^2=a^2m^2-b^2\). It must be positive, so \(|m|>\dfrac ba\). (For \(|m|=\dfrac ba\) we get the asymptotes.)
Tangent at a point: \(\dfrac{xx_1}{a^2}-\dfrac{yy_1}{b^2}=1\). Put \(x_1=a\sec\theta,\ y_1=b\tan\theta\).
Normal: \(\dfrac{a^2x}{x_1}-\dfrac{b^2y}{y_1}=a^2-b^2\) becomes \(\dfrac{a^2x}{x_1}+\dfrac{b^2y}{y_1}=a^2+b^2\).
Tangents from \((h,k)\): \((h^2-a^2)m^2-2hkm+(k^2+b^2)=0\). Perpendicular tangents need \(\dfrac{k^2+b^2}{h^2-a^2}=-1\), that is, \(h^2+k^2=a^2-b^2\).
end

trick: From the ellipse to the hyperbola
Take any result for the tangent or normal of the ellipse and change \(b^2\) to \(-b^2\). So \(c^2=a^2m^2+b^2\) becomes \(c^2=a^2m^2-b^2\). You need to learn only one list.
end

exq: JM20220628189 | Tangent with a given slope

exq: JM201904082P58 | Tangent at a point

exq: JM20220725184 | Tangents from a point

The foci behave as for the ellipse. The feet of the perpendiculars from the foci to a tangent are on \(x^2+y^2=a^2\), the product of these perpendiculars is \(b^2\), and here the **tangent** bisects \(\angle SPS'\).

## Asymptotes
Write the hyperbola as \(y=\pm\frac bax\sqrt{1-\frac{a^2}{x^2}}\). When \(x\) is very large, the square root is almost 1. So the curve comes closer and closer to the lines \(y=\pm\frac bax\), but it never reaches them.

def: Asymptotes
The lines \(y=\pm\frac bax\), together \(\frac{x^2}{a^2}-\frac{y^2}{b^2}=0\), are the **asymptotes** of \(\frac{x^2}{a^2}-\frac{y^2}{b^2}=1\). They are the diagonals of the rectangle with the sides \(2a\) and \(2b\).
end

thm: Facts about asymptotes
- The angle between them that holds the hyperbola is \(2\tan^{-1}\frac ba=2\sec^{-1}e\).
- The equations of a hyperbola, its asymptotes and its conjugate differ only in the constant term, and the three constants are in arithmetic progression.
- The product of the distances of any point of the hyperbola from the asymptotes is \(\frac{a^2b^2}{a^2+b^2}\).
end

proof: the three facts
fig: l13a | The asymptotes and the rectangle \(2a\times2b\)
**Angle.** The asymptote \(y=\dfrac bax\) makes the angle \(\tan^{-1}\dfrac ba\) with the \(x\)-axis. By symmetry the angle that holds the curve is twice this. \(\sec^2=1+\dfrac{b^2}{a^2}=e^2\), so it is also \(2\sec^{-1}e\).
**Constants.** With \(H=\dfrac{x^2}{a^2}-\dfrac{y^2}{b^2}\) the hyperbola is \(H-1=0\), the pair of asymptotes \(H=0\), the conjugate \(H+1=0\). The constants \(-1,0,1\) are in arithmetic progression, and a shift of the origin changes all three by the same number.
**Product.** The distances of \((x,y)\) from \(bx\mp ay=0\) have the product \(\dfrac{|b^2x^2-a^2y^2|}{a^2+b^2}\). On the curve \(b^2x^2-a^2y^2=a^2b^2\).
end

exn: AL-11M11-O2-51 | Eccentricity from the asymptotes

exn: AL-11M11-DY20-4 | Hyperbola from its asymptotes

## A tangent between the asymptotes
Let the tangent at \(P\) meet the asymptotes at \(A\) and \(B\).

thm: Tangent and asymptotes
- \(P\) is the midpoint of \(AB\).
- The area of triangle \(OAB\) is always \(ab\).
end

proof: the midpoint and the area
fig: l13b | A tangent between the asymptotes
The tangent at \(\theta\) is \(\dfrac xa\sec\theta-\dfrac yb\tan\theta=1\).
On \(y=\dfrac bax\): \(x=\dfrac a{\sec\theta-\tan\theta}=a(\sec\theta+\tan\theta)\). On \(y=-\dfrac bax\): \(x=a(\sec\theta-\tan\theta)\).
The mean of these is \(a\sec\theta\), the \(x\)-coordinate of \(P\). Since \(A,P,B\) are in one line, \(P\) is the midpoint of \(AB\).
Write \(u=\sec\theta+\tan\theta\) and \(v=\sec\theta-\tan\theta\), so \(uv=1\). Then \(A(au,bu)\) and \(B(av,-bv)\).
The area of \(OAB\) is \(\frac12|au\cdot(-bv)-av\cdot bu|=ab\,uv=ab\).
end

## The rectangular hyperbola \(xy=c^2\)
If \(a=b\), the asymptotes are perpendicular. Take them as the coordinate axes. By the product rule above, the product \(xy\) is constant. So the equation is \(xy=c^2\), with \(c^2=\frac{a^2}2\).

thm: \(xy=c^2\)
- Parametric point \(\left(ct,\frac ct\right)\).
- Tangent at \(t\): \(\frac xt+ty=2c\), slope \(-\frac1{t^2}\). At \((x_1,y_1)\): \(\frac x{x_1}+\frac y{y_1}=2\).
- Normal at \(t\) has the slope \(t^2\). It meets the curve again at \(t'\) with \(t^3t'=-1\).
- If a triangle is inscribed in the curve, its orthocentre is on the curve too.
- If a circle cuts the curve at \(t_1,t_2,t_3,t_4\), then \(t_1t_2t_3t_4=1\).
end

proof: the five facts
\(ct\cdot\dfrac ct=c^2\), so the point is on the curve.
\(y=\dfrac{c^2}{x}\) has \(\dfrac{dy}{dx}=-\dfrac{c^2}{x^2}=-\dfrac1{t^2}\). The tangent is \(y-\dfrac ct=-\dfrac1{t^2}(x-ct)\), that is, \(\dfrac xt+ty=2c\).
The normal has the slope \(t^2\). The chord joining \(t\) and \(t'\) has the slope \(-\dfrac1{tt'}\). So \(-\dfrac1{tt'}=t^2\), that is, \(t^3t'=-1\).
**Orthocentre.** The altitude from \(t_1\) is perpendicular to the chord \(t_2t_3\), so its slope is \(t_2t_3\). It meets the curve again at \(t\) with \(-\dfrac1{t_1t}=t_2t_3\), that is, \(t=-\dfrac1{t_1t_2t_3}\). This is the same for all three altitudes, so this point of the curve is the orthocentre.
**Circle.** Put \(x=ct,\ y=\dfrac ct\) in \(x^2+y^2+2gx+2fy+k=0\) and multiply by \(t^2\): \(c^2t^4+2gct^3+kt^2+2fct+c^2=0\). The product of the four roots is \(\dfrac{c^2}{c^2}=1\).
end

The tangent to \(xy=c^2\) cuts off a triangle of constant area \(2c^2\).

fig: l13c | A tangent to \(xy=c^2\)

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

start: One ruler, two curves
Put a ruler against two round plates so that it touches both. With two conics you can do the same, and the number of ways tells how the curves lie. We need only one idea: one line, two conditions.
end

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

proof: the last two lines of the list
The first five conditions were proved in the lectures on the circle and on the three conics.
**\(y^2=4a(x-h)\).** Put \(X=x-h\): the curve is \(y^2=4aX\) and the line is \(y=mX+(mh+c)\). So \(mh+c=\dfrac am\), that is, \(c=\dfrac am-mh\).
**Circle with centre \((h,k)\).** The distance of the centre from \(mx-y+c=0\) is the radius: \(\dfrac{|mh-k+c|}{\sqrt{1+m^2}}=r\). Square it.
end

If the curve is not in this list, put \(y=mx+c\) in its equation and make the discriminant zero.

trick: Which curve first?
Write the tangent of the curve that has the simplest slope form. For a parabola this is \(y=mx+\frac am\), with no square root. Then use the condition of the second curve, for a circle simply "distance from the centre \(=r\)".
end

## Two parabolas

Two parabolas with the axes at right angles always have exactly one common tangent.

thm: Common tangent of \(y^2=4ax\) and \(x^2=4by\)
\[m=-\left(\frac ab\right)^{1/3},\qquad a^{1/3}x+b^{1/3}y+(ab)^{2/3}=0.\]
For \(a=b\) it is \(x+y+a=0\).
end

proof: there is exactly one common tangent
fig: l15a | The common tangent \(x+y+1=0\)
\(y=mx+c\) touches \(y^2=4ax\) when \(c=\dfrac am\), and it touches \(x^2=4by\) when \(c=-bm^2\).
So \(\dfrac am=-bm^2\), that is, \(m^3=-\dfrac ab\). A cube has exactly one real root: \(m=-\left(\dfrac ab\right)^{1/3}\).
\(c=\dfrac am=-a^{2/3}b^{1/3}\). Put \(m\) and \(c\) in \(y=mx+c\) and multiply by \(b^{1/3}\): \(b^{1/3}y=-a^{1/3}x-a^{2/3}b^{2/3}\).
end

exq: JM201404060P76 | Two parabolas with different axes

exq: JM202301251100 | Two parabolas with the same axis

## Parabola and circle

exq: JM20220625196 | Centre at the vertex

fig: l15b | Common tangents of a parabola and a circle

Both curves are symmetric about the \(x\)-axis. So the tangents come in pairs \(\pm m\) and meet on this axis. This is a good check for every such question.

exq: JM20210225267 | Centre on the axis

## Ellipse and circle

exq: JM20230410299 | Same centre

An ellipse and a circle with the same centre that cut each other have four common tangents.

fig: l15c | Four common tangents

For the ellipse with half axes \(a>b\) and the circle of radius \(r\) you get \(m^2=\frac{r^2-b^2}{a^2-r^2}\). So common tangents exist only if \(b\le r\le a\), that is, if the two curves meet.

## With a hyperbola

exq: JM20220727277 | Ellipse and hyperbola

exq: JM20220730227 | A curve that is not in the list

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

start: Two curves, one pair of foci
Draw all ellipses and all hyperbolas with the same two foci. They form a net, and wherever two of them cross, the angle is exactly \(90^\circ\).
end

## Conics with the same foci
Conics with the same two foci are called **confocal**. The number \(c=ae\) is the same for them, but \(a\) and \(e\) are different.

- For an ellipse: \(c^2=a^2-b^2\).
- For a hyperbola: \(c^2=a_1^2+b_1^2\).

Most questions of this kind need only these two lines. Find \(c\) from the first conic, then \(a_1=\frac c{e_1}\) for the second, and then \(b_1\).

trick: Work with \(ae\), not with \(b\)
Same foci means \(a_1e_1=a_2e_2\). If three of these four numbers are known, the fourth follows at once. Find \(b\) only at the end.
end

exq: JM20240131185 | Hyperbola from an ellipse

thm: Confocal conics cut at right angles
If an ellipse and a hyperbola have the same foci, their tangents at each common point are perpendicular.
end

proof: the tangents are perpendicular
fig: l16a | A confocal ellipse and hyperbola
Let \(P\) be a common point and \(S,S'\) the common foci.
The normal of the ellipse at \(P\) bisects the angle \(SPS'\) (lecture Ellipse: Tangents and Normals).
The tangent of the hyperbola at \(P\) bisects the same angle.
An angle has only one internal bisector. So the tangent of the hyperbola is the normal of the ellipse, and the two tangents are perpendicular.
end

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

exq: JM20250128212 | Common chord of a circle and a hyperbola

fig: l16b | The curves \(y^2=12x\) and \(\frac{x^2}{25}+\frac{y^2}{16}=1\)

## The angle between two curves
The angle between two curves at a common point is the angle between their tangents there. Find both slopes by differentiating, then use the angle formula. The curves are **orthogonal** if the angle is \(90^\circ\).

exq: JM20210901275 | Angle between an ellipse and a circle

fig: l16c | The parabolas \(y^2=4x\) and \(x^2=4y\)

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

start: The shortest way to the river bank
A river bends like a parabola. From your tent you want the shortest way to the water. Which point of the bank do you choose? The same question decides the biggest sheet that you can cut from an elliptic plate.
end

## The shortest distance from a point

Let \(A\) be a fixed point, and let \(P\) move on a smooth curve. When is \(AP\) shortest?

thm: Shortest distance
The shortest distance from a point to a curve is measured along a **normal** of the curve.
end

proof: the shortest way is a normal
fig: l17a | The shortest segment from \(A\)
Let \(A\) be the fixed point and \(P\) the nearest point of the curve. Draw the circle with centre \(A\) and radius \(AP\).
No point of the curve is inside this circle, because it would be nearer than \(P\).
So the curve touches the circle at \(P\) and does not cross it. They have the same tangent at \(P\).
The radius \(AP\) is perpendicular to this tangent. So \(AP\) is along the normal of the curve.
end

So write the normal through \(A\). If there are several, compare the distances.

exq: JM20210720283 | A point off the axis

thm: From \((h,0)\) to \(y^2=4ax\)
- If \(h>2a\), the shortest distance is \(2\sqrt{a(h-a)}\), at the two points with \(x=h-2a\).
- If \(0\le h\le2a\), the shortest distance is \(h\), at the vertex.
end

proof: the two cases
Let \(P(x,y)\) be on \(y^2=4ax\), so \(x\ge0\). \(AP^2=(x-h)^2+4ax=x^2-2(h-2a)x+h^2\).
Complete the square: \(AP^2=\left(x-(h-2a)\right)^2+4a(h-a)\).
If \(h>2a\), the least value is at \(x=h-2a>0\): \(AP^2=4a(h-a)\).
If \(0\le h\le2a\), then \(h-2a\le0\) and the expression grows for all \(x\ge0\). So the least value is at \(x=0\): \(AP=h\).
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

fig: l17b | The tangent parallel to the line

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

Which is the largest rectangle that fits into an ellipse, and which is the largest triangle?

thm: Areas for \(\frac{x^2}{a^2}+\frac{y^2}{b^2}=1\)
- Area of the ellipse: \(\pi ab\).
- Greatest inscribed rectangle: \(2ab\).
- Greatest inscribed triangle: \(\frac{3\sqrt3}4ab\).
- A tangent forms with the axes a triangle of area at least \(ab\).
- The part of a tangent between the axes has the length at least \(a+b\).
end

proof: the five areas and lengths
fig: l17c | A rectangle in the ellipse
**Ellipse.** The ellipse is the circle \(x^2+y^2=a^2\) pressed together in the ratio \(b:a\). So its area is \(\pi a^2\cdot\dfrac ba=\pi ab\).
**Rectangle.** Let the corner in the first quadrant be \((a\cos\theta,b\sin\theta)\). The area is \(4ab\sin\theta\cos\theta=2ab\sin2\theta\le2ab\).
**Triangle.** In a circle of radius \(a\) the largest inscribed triangle is equilateral, with the area \(\dfrac{3\sqrt3}4a^2\). Pressing multiplies every area by \(\dfrac ba\), so we get \(\dfrac{3\sqrt3}4ab\).
**Tangent, area.** The tangent at \(\theta\) has the intercepts \(\dfrac a{\cos\theta}\) and \(\dfrac b{\sin\theta}\). The area is \(\dfrac{ab}{\sin2\theta}\ge ab\).
**Tangent, length.** The square of the length is \(\dfrac{a^2}{\cos^2\theta}+\dfrac{b^2}{\sin^2\theta}=a^2+b^2+a^2\tan^2\theta+b^2\cot^2\theta\ge a^2+b^2+2ab=(a+b)^2\).
end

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

start: What curve does it draw?
A rod slides with its ends on two walls. A point of the rod draws a curve on the floor. It is an ellipse, and carpenters use this to draw ellipses on wood. Here you learn to find such curves.
end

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

fig: l18a | The path of the midpoint of a focal chord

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

exq: JM20260404224 | Centroid of a variable triangle

exq: JM201901111P62 | Midpoint of the intercept of a tangent

**A sliding rod.** Let a rod \(AB\) slide with \(A\) on the \(x\)-axis and \(B\) on the \(y\)-axis. Take a point \(P\) of the rod with \(PA=p\) and \(PB=q\). If the rod makes the angle \(\theta\) with the \(x\)-axis, then \(P\) has the distance \(q\cos\theta\) from the \(y\)-axis and \(p\sin\theta\) from the \(x\)-axis. So \(P\) moves on the ellipse \(\frac{x^2}{q^2}+\frac{y^2}{p^2}=1\). Only for the midpoint is it a circle.

fig: l18b | A point of a sliding rod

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

proof: the three loci
Let \(P\) be the moving centre and \(r\) the moving radius.
**Point \(A\) and line \(\ell\).** \(PA=r\) and the distance of \(P\) from \(\ell\) is \(r\). So \(P\) is equally far from \(A\) and \(\ell\): a parabola with the focus \(A\).
**Point \(A\) inside a circle \((C,R)\).** \(PA=r\) and \(PC=R-r\). Add: \(PA+PC=R\), a constant that is larger than \(AC\): an ellipse with the foci \(A,C\).
**Two circles \((C_1,r_1)\), \((C_2,r_2)\) from outside.** \(PC_1=r+r_1\) and \(PC_2=r+r_2\). Subtract: \(PC_1-PC_2=r_1-r_2\), a constant that is smaller than \(C_1C_2\): one branch of a hyperbola with the foci \(C_1,C_2\).
end

ex: Touching a line and a circle
A circle touches the \(y\)-axis and touches the circle \((x-3)^2+y^2=4\) from outside. Its centre has a positive \(x\)-coordinate. Find the locus of its centre.
sol:
Let the centre be \((h,k)\), \(h>0\). Its radius is \(h\).
\(\sqrt{(h-3)^2+k^2}=h+2\).
\(-6h+9+k^2=4h+4\), so \(k^2=10h-5\).
The locus is the parabola \(y^2=5(2x-1)\).
end

fig: l18c | The path of the centre \(P\)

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
