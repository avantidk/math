cover: l2b
about:
A vector is a quantity with a size and a direction. Force, velocity and displacement are vectors.
In this chapter you learn to add vectors, to divide a line segment, and to multiply two vectors in two different ways: the dot product gives angles, the cross product gives areas.
The notes follow the chapter Vector Algebra of the NCERT book (Class 12). They are written for CBSE, KCET, NDA, CUET-UG and IAT together. Where a topic is not in the CBSE syllabus but another exam asks it, a tag says so.
end
need:
- Coordinates of a point in space and the distance formula
- Sine and cosine of the common angles
- Determinants of order 3
- The ratio in which a point divides a segment
end
part: 1-3 | Vectors and their addition | What a vector is, its length and direction, adding vectors, and the section formula.
part: 4-5 | Products of two vectors | The dot product for angles and projections, the cross product for areas and perpendicular directions. Most questions of the exams come from here.
part: 6-6 | Products of three vectors | Not in the CBSE syllabus. KCET, NDA, CUET-UG and IAT ask it.
isc 12I21: 1-4
cover: l4b
about:
A vector is a quantity with a size and a direction. Force, velocity and displacement are vectors.
In this chapter you learn to add vectors, to divide a line segment in a given ratio, and to multiply two vectors with the dot product, which gives angles and projections.
The next chapter, Vectors (Continued), goes on with the cross product.
end
need:
- Coordinates of a point in space and the distance formula
- Sine and cosine of the common angles
- The ratio in which a point divides a segment
end
part: 1-3 | Vectors and their addition | What a vector is, its length and direction, adding vectors, and the section formula.
part: 4-4 | The dot product | Angles, perpendicular vectors and projections.
isc 12I22: 5-6
cover: l6b
about:
This chapter continues the chapter Vectors. The cross product of two vectors is a new vector, perpendicular to both. Its length is an area.
With three vectors we get the scalar triple product, which is the volume of a box, and the test for coplanar vectors.
end
need:
- The chapter Vectors, above all components and the dot product
- Determinants of order 3
end
part: 1-1 | The cross product | Perpendicular vectors and areas.
part: 2-2 | Products of three vectors | The scalar triple product and coplanar vectors. ISC papers ask only short questions on it.

# 1 | Basic Concepts, Types and Direction Cosines of a Vector
> Tell a vector from a scalar.
> Know the types of vectors: zero, unit, coinitial, collinear, equal, negative.
> Find the length of a vector from its components.
> Find the direction cosines and direction ratios of a vector.

start: Is "5 km" enough to find your friend?
Your friend says: "I am 5 km away from you." Where do you look for them? They can be at any point of a circle around you. But "5 km towards the north-east" gives one single point. The distance alone is a **scalar**. The distance together with the direction is a **vector**.
end

## Scalars and vectors

def: Scalar and vector
- A **scalar** has only a size: length, mass, time, temperature, speed, work, density.
- A **vector** has a size and a direction: displacement, velocity, acceleration, force, weight, momentum.
end

We draw a vector as an arrow. $@AB$ starts at $A$ (initial point) and ends at $B$ (terminal point). Its length is the **magnitude** $|@AB|$. A magnitude is never negative.

The **position vector** of a point $P$ is $@OP$, the vector from the origin $O$ to $P$.

note: Current and charge
Electric current has a direction in a wire, but it is a scalar: currents are added like numbers, not with the triangle law.
end

## Types of vectors

- **Zero vector** $@0$: the initial and the terminal point are the same. Its magnitude is $0$ and it has no fixed direction.
- **Unit vector**: its magnitude is $1$. The unit vector in the direction of $@a$ is written $\hat a$.
- **Coinitial vectors**: they start at the same point.
- **Collinear (parallel) vectors**: they are parallel to one line. The lengths may differ and the directions may be opposite.
- **Equal vectors**: same magnitude and same direction. The initial points need not be the same.
- **Negative of a vector**: same magnitude, opposite direction. $@BA=-@AB$.

fig: l1a | $@a=@c$, $@b=-@a$, and $@d$ is collinear with them

We may move a vector parallel to itself without changing it. Such vectors are called **free vectors**.

ext: N-10.1-5

## Components and magnitude

Let $#i,#j,#k$ be the unit vectors along the $x$-, $y$- and $z$-axis. Then the point $P(x,y,z)$ has the position vector
\[ @r=x#i+y#j+z#k \]
The numbers $x,y,z$ are the **scalar components**, and $x#i,y#j,z#k$ are the **vector components** of $@r$.

thm: Magnitude from the components
\[ |@r|=\sqrt{x^2+y^2+z^2} \]
The unit vector in the direction of $@r$ is $\hat r=\dfrac{@r}{|@r|}$.
end

proof: the formula for the magnitude
fig: l1b | The three steps to $P(3,4,5)$
Go from $O$ along the $x$-axis by $x$, then parallel to the $y$-axis by $y$. This gives the point $N$ of the $xy$-plane.
These two steps are perpendicular: $ON^2=x^2+y^2$.
From $N$ go parallel to the $z$-axis by $z$. This step is perpendicular to $ON$: $OP^2=ON^2+z^2$.
So $OP^2=x^2+y^2+z^2$. Take the positive root.
$\hat r$ has the length $\dfrac{|@r|}{|@r|}=1$, and dividing by a positive number keeps the direction.
end

exq: CBSE26S51-Q16 | length known

## Direction cosines and direction ratios

Let $@r$ make the angles $\alpha,\beta,\gamma$ with the positive $x$-, $y$- and $z$-axis. They are its **direction angles**.

def: Direction cosines and direction ratios
- $l=\cos\alpha,\ m=\cos\beta,\ n=\cos\gamma$ are the **direction cosines** of $@r$.
- Any three numbers $a,b,c$ proportional to $l,m,n$ are **direction ratios**. The components $x,y,z$ are one choice.
end

thm: Direction cosines of $@r=x#i+y#j+z#k$
\[ l=\dfrac x{|@r|},\quad m=\dfrac y{|@r|},\quad n=\dfrac z{|@r|} \]
\[ l^2+m^2+n^2=1,\qquad \hat r=l#i+m#j+n#k \]
end

proof: $l^2+m^2+n^2=1$
fig: l1c | The angles of $@OP$ with the axes
Draw the perpendicular $PA$ from $P$ to the $x$-axis. Then $OA=x$.
The triangle $OAP$ has a right angle at $A$, so $\cos\alpha=\dfrac{OA}{OP}=\dfrac x{|@r|}$. In the same way for $\beta$ and $\gamma$.
Square and add: $l^2+m^2+n^2=\dfrac{x^2+y^2+z^2}{|@r|^2}=1$.
$\hat r=\dfrac{x#i+y#j+z#k}{|@r|}=l#i+m#j+n#k$.
end

trick: Equal angles with the axes
If $\alpha=\beta=\gamma$, then $3l^2=1$ and $l=\pm\dfrac1{\sqrt3}$.
So a vector of length $r$ with equal angles is $\pm\dfrac r{\sqrt3}(<1,1,1>)$. This question comes in almost every exam.
end

note: Sines and cosines
$\cos^2\alpha+\cos^2\beta+\cos^2\gamma=1$, but $\sin^2\alpha+\sin^2\beta+\sin^2\gamma=3-1=2$.
end

exq: CBSE26S41-Q25B | two angles given

exq: CUET20230623S3-038 | equal angles

ext: N-M-1

pyq: NDA20260913068 NDA20200419067 NDA20250413026 CBSE25S21-Q21A
pyqi: ISC2026-Q15-01 ISC2023-Q16A ISC2020-Q15-01 ISC2026I-Q15-02

sum:
- A vector has a magnitude and a direction. Equal vectors have both the same.
- $|x#i+y#j+z#k|=\sqrt{x^2+y^2+z^2}$ and $\hat a=\dfrac{@a}{|@a|}$.
- A vector of length $k$ in the direction of $@a$ is $k\hat a$. For "parallel to" also $-k\hat a$ is right.
- $l=\cos\alpha,\ m=\cos\beta,\ n=\cos\gamma$ and $l^2+m^2+n^2=1$.
- Direction ratios divided by their length give the direction cosines.
- Equal angles with the axes: $\pm\dfrac1{\sqrt3}(<1,1,1>)$.
end

own:
L1 | Find the direction cosines of the vector \(6\hat i-2\hat j+3\hat k\). || \(\frac67,-\frac27,\frac37\)
L1 | A vector makes the angles \(60^\circ\) and \(60^\circ\) with the \(x\)- and the \(y\)-axis and an acute angle with the \(z\)-axis. Find this acute angle. || \(45^\circ\)
L1 | Can a line make the angles \(30^\circ\) and \(45^\circ\) with the \(x\)- and the \(y\)-axis? || No
L2 | A vector of length 21 has the direction ratios \(2,-3,6\) and makes an acute angle with the \(x\)-axis. Find the vector. || \(6\hat i-9\hat j+18\hat k\)
L2 | The direction angles of a vector are \(\alpha,\beta,\gamma\). Find \(\cos2\alpha+\cos2\beta+\cos2\gamma\). || \(-1\)
L2 | The vector \(\vec r\) has length 10 and makes the angles \(45^\circ\) with the \(x\)-axis and \(60^\circ\) with the \(y\)-axis. Find all possible values of its \(z\)-component. || \(\pm5\)
L1 | Find \(k\) if \(\frac23\hat i-\frac13\hat j+k\hat k\) is a unit vector and \(k>0\). || \(\frac23\)
L2 | A vector lies in the \(yz\)-plane, has length 6 and makes \(30^\circ\) with the positive \(y\)-axis. Its \(z\)-component is positive. Find the vector. || \(3\sqrt3\hat j+3\hat k\)
end

npown:
L1 | Write the unit vector in the direction of \(3\hat i-4\hat j\). || \(\frac35\hat i-\frac45\hat j\)
L1 | Find the length of \(\hat i-2\hat j+2\hat k\). || 3
L2 | A vector makes the same acute angle with all three axes and has length 6. Find the vector. || \(2\sqrt3(\hat i+\hat j+\hat k)\)
L2 | The point \(P\) is 14 units from the origin and \(\vec{OP}\) has the direction ratios \(3,-2,6\). Find the position vector of \(P\) when its \(x\)-coordinate is positive. || \(6\hat i-4\hat j+12\hat k\)
L1 | Find the direction cosines of the \(y\)-axis. || \(0,1,0\)
L2 | Find the angle between \(\hat i+\hat j+\sqrt2\hat k\) and the \(z\)-axis. || \(45^\circ\)
L2 | The direction angles of a vector satisfy \(\alpha=\beta\) and \(\gamma=90^\circ\), and \(\alpha\) is acute. Find \(\alpha\). || \(45^\circ\)
end

# 2 | Addition, Components and Multiplication by a Scalar
> Add vectors with the triangle law and the parallelogram law.
> Add, subtract and compare vectors in components.
> Find the vector joining two points.
> Decide when vectors and points are collinear.

start: Why does a boat not land where it points?
A boat points straight across a river and moves at 4 km/h. The water flows at 3 km/h to the side. The boat reaches the other bank further down the river. Its real velocity is the sum of two arrows that stand at a right angle: $\sqrt{4^2+3^2}=5$ km/h, and not $7$ km/h.
end

## Adding vectors

def: Triangle law
To add $@a$ and $@b$, place the start of $@b$ at the end of $@a$. The sum goes from the start of $@a$ to the end of $@b$:
\[ @AB+@BC=@AC \]
end

fig: l2a | Triangle law

If $@a$ and $@b$ start at the same point, then $@a+@b$ is the diagonal of the parallelogram on them. This is the **parallelogram law**. The other diagonal is $@a-@b$, drawn from the end of $@b$ to the end of $@a$.

fig: l2b | The two diagonals of the parallelogram

thm: Rules of addition
- $@a+@b=@b+@a$
- $(@a+@b)+@c=@a+(@b+@c)$
- $@a+@0=@a$ and $@a+(-@a)=@0$
- In a triangle: $@AB+@BC+@CA=@0$
end

proof: $@a+@b=@b+@a$
fig: l2c | Two ways from $O$ to $C$
Let $OACB$ be a parallelogram with $@OA=@a$ and $@OB=@b$.
Opposite sides are equal vectors: $@AC=@b$ and $@BC=@a$.
The way over $A$: $@OC=@OA+@AC=@a+@b$.
The way over $B$: $@OC=@OB+@BC=@b+@a$.
Both ways end at the same point, so the sums are equal.
end

ext: N-10.2-18

## Multiplication by a scalar

def: The vector $\lambda@a$
- Its length is $|\lambda||@a|$.
- Its direction is that of $@a$ when $\lambda>0$, and opposite when $\lambda<0$.
end

thm: Test for collinear vectors
Two vectors $@a\ne@0$ and $@b$ are collinear exactly when $@b=\lambda@a$ for some number $\lambda$. In components:
\[ \dfrac{b_1}{a_1}=\dfrac{b_2}{a_2}=\dfrac{b_3}{a_3}=\lambda \]
end

proof: collinear vectors are multiples
fig: l2d | $@b=2@a$ and $@c=-@a$
$\lambda@a$ has the same or the opposite direction as $@a$, so it is always collinear with $@a$.
Now let $@b$ be collinear with $@a$. Take $\lambda=\dfrac{|@b|}{|@a|}$ when the directions are the same, and $\lambda=-\dfrac{|@b|}{|@a|}$ when they are opposite.
Then $\lambda@a$ has the length $|@b|$ and the direction of $@b$.
So $\lambda@a=@b$. Comparing the components gives the three ratios.
end

## Working with components

Let $@a=a_1#i+a_2#j+a_3#k$ and $@b=b_1#i+b_2#j+b_3#k$.

- $@a\pm@b=(a_1\pm b_1)#i+(a_2\pm b_2)#j+(a_3\pm b_3)#k$
- $\lambda@a=\lambda a_1#i+\lambda a_2#j+\lambda a_3#k$
- $@a=@b$ exactly when $a_1=b_1,\ a_2=b_2,\ a_3=b_3$

thm: Vector joining two points
For $P(x_1,y_1,z_1)$ and $Q(x_2,y_2,z_2)$:
\[ @PQ=(x_2-x_1)#i+(y_2-y_1)#j+(z_2-z_1)#k \]
"End minus start."
end

proof: end minus start
fig: l2e | $@OP+@PQ=@OQ$
Triangle law in $OPQ$: $@OP+@PQ=@OQ$.
So $@PQ=@OQ-@OP$.
Put $@OP=x_1#i+y_1#j+z_1#k$ and $@OQ=x_2#i+y_2#j+z_2#k$ and subtract the components.
end

exq: CBSE26-Q23 | given length, opposite direction

exq: CBSE25S22-Q24 | r as a combination of p and q

## Collinear points

Three points $A,B,C$ are collinear when $@AB$ and $@BC$ are collinear. Both vectors contain the point $B$, so parallel means "on one line".

exq: CBSE26S51-Q30A | three toys on a line

trick: $|\lambda@a|$ when $\lambda$ runs through an interval
$|\lambda@a|=|\lambda||@a|$. If the interval contains $0$, the smallest value is $0$. The greatest value belongs to the end that is further from $0$.
Example: $|@a|=4$ and $-3\le\lambda\le2$ gives $0\le|\lambda@a|\le12$.
end

ext: N-M-3

exq: CBSE26S43-Q24 | unit vectors along the diagonals

pyq: CBSE26S21-Q13 CBSE25S21-Q24 NDA20240901054 CUET20260514S2-021 IAT20260607033
pyqi: ISC2024-Q15-01 ISC2024-Q15-05

sum:
- $@AB+@BC=@AC$. In a closed figure the sum is $@0$.
- On the sides $@a,@b$ of a parallelogram the diagonals are $@a+@b$ and $@a-@b$.
- $|\lambda@a|=|\lambda||@a|$.
- $@PQ=$ position vector of $Q$ minus position vector of $P$.
- $@a,@b$ collinear $\Leftrightarrow$ $@b=\lambda@a$ $\Leftrightarrow$ proportional components.
- $A,B,C$ collinear $\Leftrightarrow$ $@AB=\lambda\,@BC$.
end

npown:
L2 | \(ABCDEF\) is a regular hexagon with \(\vec{AB}=\vec a\) and \(\vec{BC}=\vec b\). Write \(\vec{CD}\) with \(\vec a\) and \(\vec b\). || \(\vec b-\vec a\)
L2 | A plane flies 300 km towards the east and then 400 km towards the north. How far is it from the start? || 500 km
end

# 3 | Section Formula
> Find the point that divides a segment inside or outside in a given ratio.
> Use the midpoint, the median and the centroid.
> Find the ratio in which a point divides a segment.

start: Where do you hold a stick with two weights?
A stick has 2 kg at one end and 1 kg at the other end. It stays level when you hold it nearer to the heavy end, at one third of its length. The point of balance divides the stick in the ratio $1:2$. The section formula finds exactly such points.
end

## Internal and external division

Let $P$ and $Q$ have the position vectors $@a$ and $@b$.

thm: Section formula
If $R$ divides $PQ$ in the ratio $m:n$
- internally: $@r=\dfrac{m@b+n@a}{m+n}$
- externally: $@r=\dfrac{m@b-n@a}{m-n}$, $m\ne n$
- Midpoint ($m=n$): $@r=\dfrac{@a+@b}2$
end

proof: the section formula
fig: l3a | $PR:RQ=m:n$ inside the segment
$PR:RQ=m:n$ and the directions are the same, so $n\,@PR=m\,@RQ$.
Write each vector as "end minus start": $n(@r-@a)=m(@b-@r)$.
Collect $@r$: $(m+n)@r=m@b+n@a$. Divide by $m+n$.
For external division $R$ lies outside, and $@PR$ and $@RQ$ have opposite directions: $n\,@PR=-m\,@RQ$. This only changes $n$ into $-n$.
end

fig: l3b | External division in the ratio $3:1$

trick: Cross multiplication
Write the ratio $m:n$ above the segment $P\,(@a)$ and $Q\,(@b)$. Multiply crosswise: $m$ with the far end $@b$, $n$ with the far end $@a$. Add, and divide by the sum of the numbers.
end

ext: E-Ex3

exq: CUET20260519S1-050 | internal, 2:1

exq: CBSE24S51-Q15 | a point and a midpoint

## "Produced"

"$C$ on $BA$ produced" means: go from $B$ to $A$ and then further. Do not use the formula blindly. Write the vector equation of the question.

exq: CBSE25S61-Q24A | on BA produced

## Median and centroid

thm: Median and centroid
In the triangle $ABC$ with position vectors $@a,@b,@c$:
- The median vector from $A$ is $@AD=\dfrac{@AB+@AC}2$.
- The centroid is $@g=\dfrac{@a+@b+@c}3$.
- $@GA+@GB+@GC=@0$
end

proof: median and centroid
fig: l3c | The medians meet in $G$
$D$ is the midpoint of $BC$: $@d=\dfrac{@b+@c}2$.
$@AD=@d-@a=\dfrac{(@b-@a)+(@c-@a)}2=\dfrac{@AB+@AC}2$.
Take the point $G$ that divides $AD$ in the ratio $2:1$: $@g=\dfrac{2@d+@a}{3}=\dfrac{@a+@b+@c}3$.
This result does not change when we exchange $A,B,C$. So the same point lies on all three medians.
$@GA+@GB+@GC=(@a+@b+@c)-3@g=@0$.
end

exq: CBSE26S21-Q24 | the length of a median

## Finding the ratio

If $C$ lies on the line $AB$, compare the vectors $@AC$ and $@CB$. If $@AC=k\,@CB$, then $C$ divides $AB$ in the ratio $k:1$. A negative $k$ means external division.

trick: One coordinate is enough
If it is known that the point lies on the segment, use only one coordinate to find the ratio, then find the other coordinates from it.
end

exq: CBSE25S41-Q06 | one coordinate known

ext: N-M-8

pyq: KCET20240418108 NDA20250413028 CBSE25S51-Q25 NDA20220410097
pyqi: ISC2026-Q16A ISC2025I-Q15-01

sum:
- Internal: $\dfrac{m@b+n@a}{m+n}$. External: $\dfrac{m@b-n@a}{m-n}$. Midpoint: $\dfrac{@a+@b}2$.
- Median from $A$: $\dfrac{@AB+@AC}2$.
- Centroid: $\dfrac{@a+@b+@c}3$. It divides each median in the ratio $2:1$ from the vertex.
- $@AC=k\,@CB$: the point $C$ divides $AB$ in the ratio $k:1$.
- "Produced": write the vector equation first.
end

own:
L1 | Find the position vector of the point that divides the join of \(A(1,2,3)\) and \(B(4,5,-3)\) internally in the ratio \(1:2\). || \(2\hat i+3\hat j+\hat k\)
L1 | Two vertices of a triangle have the position vectors \(\hat i+\hat j\) and \(2\hat i-\hat k\), and its centroid is the origin. Find the position vector of the third vertex. || \(-3\hat i-\hat j+\hat k\)
L2 | In which ratio does the \(xy\)-plane divide the segment from \(A(1,2,4)\) to \(B(3,-1,-2)\)? || \(2:1\)
L2 | \(ABCD\) is a parallelogram with \(A(1,0,2)\), \(B(3,1,1)\) and \(C(4,3,5)\). Find the position vector of \(D\). || \(2\hat i+2\hat j+6\hat k\)
L2 | The points \(A(\vec a)\) and \(B(\vec b)\) are given and \(C\) lies on \(AB\) produced with \(AC=3AB\). Find the position vector of \(C\). || \(3\vec b-2\vec a\)
L3 | In the triangle \(ABC\) the point \(D\) divides \(BC\) in the ratio \(2:1\), and \(E\) is the midpoint of \(AD\). Write \(\vec{AE}\) with \(\vec{AB}=\vec p\) and \(\vec{AC}=\vec q\). || \(\frac{\vec p+2\vec q}6\)
L2 | \(E\) and \(F\) are the midpoints of \(AC\) and \(BD\) of a quadrilateral \(ABCD\), and \(\vec{AB}+\vec{CD}=k\,\vec{EF}\). Find \(k\). || 2
L1 | Find the length of the median through \(A\) of the triangle with \(\vec{AB}=2\hat i+4\hat j\) and \(\vec{AC}=4\hat i+4\hat k\). || \(\sqrt{17}\)
end

npown:
L1 | Find the midpoint of the segment joining \(A(1,-3,5)\) and \(B(3,1,-1)\). || \((2,-1,2)\)
L1 | Find the centroid of the triangle with the vertices \((1,2,3)\), \((4,0,-1)\) and \((1,1,4)\). || \((2,1,2)\)
L2 | The point \(P\) divides the join of \(2\vec a+\vec b\) and \(\vec a-\vec b\) internally in the ratio \(3:2\). Find its position vector. || \(\frac{7\vec a-\vec b}5\)
L2 | In which ratio does the \(yz\)-plane divide the join of \((-2,4,7)\) and \((3,-5,8)\)? || \(2:3\)
L2 | \(M\) is the midpoint of \(AB\), and \(O\) is any point. Write \(\vec{OA}+\vec{OB}\) with \(\vec{OM}\). || \(2\,\vec{OM}\)
L1 | \(C(3,4,5)\) is the midpoint of \(A(1,2,3)\) and \(B\). Find \(B\). || \((5,6,7)\)
L2 | The point \(Q\) lies on \(OP\) produced with \(OQ=\frac52\,OP\), and \(P\) is \((2,-4,6)\). Find \(Q\). || \((5,-10,15)\)
L3 | \(G\) is the centroid of the triangle \(ABC\). Write \(\vec{AG}\) with \(\vec{AB}=\vec p\) and \(\vec{AC}=\vec q\). || \(\frac{\vec p+\vec q}3\)
end

# 4 | Scalar (Dot) Product and Projection
> Work out the dot product from lengths and angle, and from components.
> Find the angle between two vectors and test for a right angle.
> Find the projection of one vector on another.
> Use $|@a+@b|^2$ and $@a+@b+@c=@0$.

start: Why do you pull a suitcase with a low handle?
You pull a suitcase with a strap. Only the part of your force along the floor moves it forward. The part that points upwards does not help. The useful part is $F\cos\theta$: the projection of the force on the direction of the road. The work is $F\,d\cos\theta$, and this is the dot product of force and displacement.
end

## The dot product

def: Dot product
Let $\theta$ be the angle between $@a$ and $@b$, $0\le\theta\le\pi$.
\[ @a\cdot@b=|@a||@b|\cos\theta \]
The result is a number. It is positive for an acute angle, $0$ for a right angle and negative for an obtuse angle.
end

- $@a\cdot@a=|@a|^2$
- $#i\cdot#i=#j\cdot#j=#k\cdot#k=1$ and $#i\cdot#j=#j\cdot#k=#k\cdot#i=0$
- $@a\cdot@b=@b\cdot@a$ and $@a\cdot(@b+@c)=@a\cdot@b+@a\cdot@c$

note: The angle between two vectors
Draw both vectors from the same point before you read the angle. In the triangle $ABC$ the angle at $B$ lies between $@BA$ and $@BC$, not between $@AB$ and $@BC$.
end

thm: Dot product in components
\[ @a\cdot@b=a_1b_1+a_2b_2+a_3b_3 \]
\[ \cos\theta=\dfrac{a_1b_1+a_2b_2+a_3b_3}{\sqrt{a_1^2+a_2^2+a_3^2}\sqrt{b_1^2+b_2^2+b_3^2}} \]
Vectors that are not zero are perpendicular exactly when $a_1b_1+a_2b_2+a_3b_3=0$.
end

proof: the formula with components
fig: l4a | The triangle with the sides $@a$, $@b$ and $@a-@b$
Cosine rule in the triangle: $|@a-@b|^2=|@a|^2+|@b|^2-2|@a||@b|\cos\theta$.
So $2\,@a\cdot@b=|@a|^2+|@b|^2-|@a-@b|^2$.
In components the right side is $\sum a_i^2+\sum b_i^2-\sum(a_i-b_i)^2=2\sum a_ib_i$.
Divide by 2: $@a\cdot@b=a_1b_1+a_2b_2+a_3b_3$.
Divide by $|@a||@b|$ to get $\cos\theta$.
end

exq: CBSE26S51-Q24A | a + λb perpendicular to c

ext: N-10.3-15

## Projection

def: Projection of $@a$ on $@b$
Let the foot of the perpendicular from the end of $@a$ fall on the line of $@b$. The signed length from the start to this foot is the projection of $@a$ on $@b$.
end

thm: Projection
- Projection (a number): $\dfrac{@a\cdot@b}{|@b|}$
- Projection vector: $\left(\dfrac{@a\cdot@b}{|@b|^2}\right)@b$
- The part of $@a$ perpendicular to $@b$: $@a-\left(\dfrac{@a\cdot@b}{|@b|^2}\right)@b$
end

proof: the projection
fig: l4b | The shadow of $@a$ on the line of $@b$
In the right triangle the side along $@b$ has the signed length $|@a|\cos\theta$.
Multiply and divide by $|@b|$: $|@a|\cos\theta=\dfrac{|@a||@b|\cos\theta}{|@b|}=\dfrac{@a\cdot@b}{|@b|}$.
The projection vector has this length along $\hat b=\dfrac{@b}{|@b|}$. This gives $\dfrac{@a\cdot@b}{|@b|^2}@b$.
Subtract it from $@a$ to get the perpendicular part.
end

note: On which vector?
"Projection of $@a$ on $@b$" is divided by $|@b|$, the vector **on** which we project.
end

exq: CBSE24S53-Q30 | projection of a sum

exq: CBSE26S2-Q21 | length and direction ratios given

ext: N-Ex30

## The length of a sum

thm: Squares of sums
- $|@a\pm@b|^2=|@a|^2+|@b|^2\pm2\,@a\cdot@b$
- $(@a+@b)\cdot(@a-@b)=|@a|^2-|@b|^2$
- $|@a+@b|^2+|@a-@b|^2=2(|@a|^2+|@b|^2)$
- $|@a+@b+@c|^2=|@a|^2+|@b|^2+|@c|^2+2(@a\cdot@b+@b\cdot@c+@c\cdot@a)$
end

proof: the four formulas
fig: l4c | The diagonals of the parallelogram
$|@a+@b|^2=(@a+@b)\cdot(@a+@b)=@a\cdot@a+2\,@a\cdot@b+@b\cdot@b$. With $-@b$ in place of $@b$ the middle term changes its sign.
$(@a+@b)\cdot(@a-@b)=@a\cdot@a-@a\cdot@b+@b\cdot@a-@b\cdot@b=|@a|^2-|@b|^2$.
Add the two formulas for $|@a+@b|^2$ and $|@a-@b|^2$: the terms $\pm2\,@a\cdot@b$ cancel.
For three vectors multiply out $(@a+@b+@c)\cdot(@a+@b+@c)$. Each square comes once and each product twice.
end

trick: $@a+@b+@c=@0$
- For the sum $@a\cdot@b+@b\cdot@c+@c\cdot@a$: square the whole equation. The sum is $-\frac12(|@a|^2+|@b|^2+|@c|^2)$.
- For the angle between $@a$ and $@b$: bring $@c$ to the other side and square $|@a+@b|=|@c|$.
end

exq: CBSE25S51-Q30A | angle from a + b + c = 0

exq: CUET20260518S1-024 | the other diagonal

trick: Two unit vectors with the angle $\theta$
$|@a+@b|=2\cos\dfrac\theta2$ and $|@a-@b|=2\sin\dfrac\theta2$.
$@a+@b$ is a unit vector for $\theta=120^\circ$, and $@a-@b$ is one for $\theta=60^\circ$.
end

exq: CBSE25S51-Q30B | the half angle

## Two inequalities

thm: Cauchy-Schwarz and triangle inequality
\[ |@a\cdot@b|\le|@a||@b|,\qquad |@a+@b|\le|@a|+|@b| \]
end

proof: both inequalities
fig: l4d | One side is not longer than the other two together
$|@a\cdot@b|=|@a||@b||\cos\theta|$ and $|\cos\theta|\le1$. This is the first one.
$|@a+@b|^2=|@a|^2+2\,@a\cdot@b+|@b|^2\le|@a|^2+2|@a||@b|+|@b|^2$.
The right side is $(|@a|+|@b|)^2$. Take the positive roots.
end

exq: CBSE26S51-Q30B | at most 9

pyq: KCET20260424111 NDA20250914056 CUET20260514S2-016 NDA20240901053 CBSE25S22-Q01
pyqi: ISC2025I-Q17 ISC2026-Q16B ISC2026-Q15-02 ISC2023-Q16B

sum:
- $@a\cdot@b=|@a||@b|\cos\theta=a_1b_1+a_2b_2+a_3b_3$.
- Perpendicular: $@a\cdot@b=0$. Acute: positive. Obtuse: negative (but not $\theta=\pi$).
- Projection of $@a$ on $@b$: $\dfrac{@a\cdot@b}{|@b|}$.
- $|@a\pm@b|^2=|@a|^2+|@b|^2\pm2\,@a\cdot@b$.
- $|@a+@b|=|@a-@b|$ means $@a\perp@b$.
- A length is given or asked: square it.
end

# 5 | Vector (Cross) Product
> Work out the cross product with the definition and with a determinant.
> Find a vector that is perpendicular to two given vectors.
> Find the area of a triangle and of a parallelogram, also from its diagonals.
> Use the identity with $|@a\times@b|$ and $@a\cdot@b$.

start: Why is the handle of a door far from the hinge?
Push a door near its hinge: it hardly moves. Push it at the handle: it opens easily. The turning effect is force times distance times the sine of the angle between them. It also has a direction: the axis of the turn. So the turning effect is a vector, the cross product $@r\times@F$.
end

## The cross product

def: Cross product
Let $\theta$ be the angle between $@a$ and $@b$.
\[ @a\times@b=|@a||@b|\sin\theta\;\hat n \]
$\hat n$ is the unit vector perpendicular to both. Its direction follows the **right hand rule**: turn the fingers of the right hand from $@a$ to $@b$; the thumb shows $\hat n$.
end

fig: l5a | $@a\times@b$ is perpendicular to both vectors

- $@b\times@a=-(@a\times@b)$
- $@a\times@a=@0$. For vectors that are not zero, $@a\times@b=@0$ means: they are parallel.
- $@a\times(@b+@c)=@a\times@b+@a\times@c$
- $#i\times#j=#k,\ #j\times#k=#i,\ #k\times#i=#j$. In the other order the sign changes: $#j\times#i=-#k$.

thm: Cross product in components
\[ @a\times@b=[[a_1,a_2,a_3;b_1,b_2,b_3]] \]
\[ =(a_2b_3-a_3b_2)#i-(a_1b_3-a_3b_1)#j+(a_1b_2-a_2b_1)#k \]
end

proof: the determinant
fig: l5b | With the arrow: plus. Against it: minus.
Multiply out $(a_1#i+a_2#j+a_3#k)\times(b_1#i+b_2#j+b_3#k)$. This gives nine products.
The products $#i\times#i,\ #j\times#j,\ #k\times#k$ are $@0$.
$#j\times#k=#i$ and $#k\times#j=-#i$ give $(a_2b_3-a_3b_2)#i$.
$#i\times#k=-#j$ and $#k\times#i=#j$ give $-(a_1b_3-a_3b_1)#j$.
$#i\times#j=#k$ and $#j\times#i=-#k$ give $(a_1b_2-a_2b_1)#k$. This is the expanded determinant.
end

note: The sign of the middle term
Most mistakes happen at $#j$: there is a minus in front of its bracket. Check your result: its dot product with $@a$ and with $@b$ must be $0$.
end

## Vectors perpendicular to two vectors

Every vector perpendicular to $@a$ and $@b$ is a multiple of $@a\times@b$.
- Unit vectors: $\pm\dfrac{@a\times@b}{|@a\times@b|}$
- Length $k$: $\pm k\,\dfrac{@a\times@b}{|@a\times@b|}$

exq: CBSE24S51-Q30 | length 4, with a check

exq: CBSE24S52-Q30 | perpendicular to two, dot product given

## Areas

thm: Areas
- Parallelogram with the sides $@a,@b$: $|@a\times@b|$
- Triangle with the sides $@a,@b$: $\dfrac12|@a\times@b|$
- Parallelogram with the diagonals $@d_1,@d_2$: $\dfrac12|@d_1\times@d_2|$
end

proof: the areas
fig: l5c | Base $|@a|$, height $|@b|\sin\theta$
The parallelogram has the base $|@a|$ and the height $|@b|\sin\theta$. Its area is $|@a||@b|\sin\theta=|@a\times@b|$.
A diagonal cuts it into two equal triangles. Each has the area $\dfrac12|@a\times@b|$.
Diagonals: $@d_1=@a+@b$ and $@d_2=@b-@a$.
$@d_1\times@d_2=@a\times@b-@b\times@a=2(@a\times@b)$. Half of its length is the area.
end

exq: CBSE26S3-Q24 | triangle from three points

exq: CBSE26S6-Q13 | diagonals given

ext: N-M-10

## Lagrange's identity

thm: Dot and cross product together
\[ |@a\times@b|^2+(@a\cdot@b)^2=|@a|^2|@b|^2 \]
end

proof: the identity
fig: l5d | The two products as the sides of a right triangle
$|@a\times@b|^2=|@a|^2|@b|^2\sin^2\theta$ and $(@a\cdot@b)^2=|@a|^2|@b|^2\cos^2\theta$.
Add: $\sin^2\theta+\cos^2\theta=1$.
Divide the two products: $\tan\theta=\dfrac{|@a\times@b|}{@a\cdot@b}$ when $@a\cdot@b\ne0$.
end

exq: CUET20260518S1-032 | length of the cross product

## Equations with products

trick: Same dot product and same cross product
Let $@a\ne@0$.
- From $@a\cdot@b=@a\cdot@c$ alone we cannot cancel $@a$. It says: $@a\perp(@b-@c)$ or $@b=@c$.
- From $@a\times@b=@a\times@c$ alone: $@b-@c$ is parallel to $@a$, so $@b=@c+\lambda@a$.
- Both together give $@b=@c$.
end

exq: CBSE25S51-Q24B | both conditions

exq: KCET20260424109 | find c

pyq: NDA20260913069 CBSE26S41-Q25A CUET20260515S1-047 NDA20250914068 IAT20250525039
pyqi: ISC2025-Q17 ISC2026I-Q16A ISC2024-Q16A ISC2024-Q16B ISC2026-Q15-04

sum:
- $|@a\times@b|=|@a||@b|\sin\theta$, direction by the right hand rule.
- $@a\times@b=-@b\times@a$. Parallel vectors have the cross product $@0$.
- Perpendicular to both, length $k$: $\pm k\dfrac{@a\times@b}{|@a\times@b|}$.
- Triangle $\dfrac12|@a\times@b|$, parallelogram $|@a\times@b|$, with diagonals $\dfrac12|@d_1\times@d_2|$.
- $|@a\times@b|^2+(@a\cdot@b)^2=|@a|^2|@b|^2$.
end

dppx: NDA20250914070

# 6 | Scalar and Vector Triple Products
tag: ext
> Work out $@a\cdot(@b\times@c)$ with a determinant.
> Find the volume of a parallelepiped and of a tetrahedron.
> Test three vectors and four points for being coplanar.
> Use the formula for $@a\times(@b\times@c)$.

start: How much does a leaning stack of books hold?
A straight stack of books is a box. Push it so that it leans: the base and the height stay the same, so the volume stays the same. Three edges that start at one corner describe the leaning box. One single product of these three vectors gives its volume.
end

## The scalar triple product

def: Scalar triple product
\[ [@a\ @b\ @c]=@a\cdot(@b\times@c) \]
It is also called the box product. The result is a number.
end

thm: Scalar triple product in components
\[ [@a\ @b\ @c]=\begin{vmatrix}a_1&a_2&a_3\\b_1&b_2&b_3\\c_1&c_2&c_3\end{vmatrix} \]
Its absolute value is the volume of the parallelepiped with the edges $@a,@b,@c$.
end

proof: the volume
fig: l6a | Base $|@b\times@c|$ and the height along $@b\times@c$
The base on $@b$ and $@c$ has the area $|@b\times@c|$.
The height is the projection of $@a$ on the direction perpendicular to the base: $|@a||\cos\varphi|$, where $\varphi$ is the angle between $@a$ and $@b\times@c$.
Volume $=|@b\times@c||@a||\cos\varphi|=|@a\cdot(@b\times@c)|$.
In components $@b\times@c$ is the determinant with $#i,#j,#k$ in the first row. The dot product with $@a$ puts $a_1,a_2,a_3$ in their places.
end

thm: Properties
- Cyclic change: $[@a\ @b\ @c]=[@b\ @c\ @a]=[@c\ @a\ @b]$
- Exchange of two vectors changes the sign: $[@a\ @b\ @c]=-[@b\ @a\ @c]$
- Dot and cross can be exchanged: $@a\cdot(@b\times@c)=(@a\times@b)\cdot@c$
- Two equal or parallel vectors: the product is $0$
- Volume of the tetrahedron with the edges $@a,@b,@c$: $\dfrac16|[@a\ @b\ @c]|$
end

proof: the properties
fig: l6b | The tetrahedron is one sixth of the box
The product is a determinant with the rows $@a,@b,@c$. Exchanging two rows changes the sign of a determinant.
A cyclic change is two exchanges, so the sign stays.
$(@a\times@b)\cdot@c=@c\cdot(@a\times@b)=[@c\ @a\ @b]=[@a\ @b\ @c]$.
Two proportional rows make the determinant $0$.
The tetrahedron has half of the base of the box, and a pyramid has one third of base times height: $\dfrac12\cdot\dfrac13=\dfrac16$.
end

exq: KCET20240418109 | volume

ext: N-M-18

## Coplanar vectors and points

thm: Test for coplanar vectors
Three vectors are coplanar (parallel to one plane) exactly when $[@a\ @b\ @c]=0$.
Four points $A,B,C,D$ are coplanar exactly when $[@AB\ @AC\ @AD]=0$.
end

proof: coplanar means volume 0
fig: l6c | Three vectors in one plane
If the three vectors lie in one plane, the box on them is flat. Its volume is $0$.
If the volume is $0$, then the base or the height is $0$. In both cases the three vectors fit into one plane.
Four points lie in one plane exactly when the three vectors from $A$ to the other points do.
end

exq: NDA20200419070 | find p

exq: KCET20190429105 | a product of sums

trick: Products of sums
$[@a+@b\ \ @b+@c\ \ @c+@a]=2[@a\ @b\ @c]$ and $[@a-@b\ \ @b-@c\ \ @c-@a]=0$.
In general take the determinant of the coefficients and multiply it by $[@a\ @b\ @c]$.
end

## The vector triple product

thm: Vector triple product
\[ @a\times(@b\times@c)=(@a\cdot@c)@b-(@a\cdot@b)@c \]
\[ (@a\times@b)\times@c=(@a\cdot@c)@b-(@b\cdot@c)@a \]
It lies in the plane of the two vectors in the bracket.
end

proof: the formula
fig: l6d | $@a\times(@b\times@c)$ lies in the plane of $@b$ and $@c$
Choose the axes so that $@b=b_1#i$ and $@c=c_1#i+c_2#j$. Let $@a=a_1#i+a_2#j+a_3#k$.
$@b\times@c=b_1c_2#k$.
$@a\times(@b\times@c)=a_2b_1c_2#i-a_1b_1c_2#j$.
Right side: $(a_1c_1+a_2c_2)b_1#i-a_1b_1(c_1#i+c_2#j)=a_2b_1c_2#i-a_1b_1c_2#j$. Both sides agree.
The second formula follows from $(@a\times@b)\times@c=-@c\times(@a\times@b)$.
end

note: The brackets matter
$@a\times(@b\times@c)$ and $(@a\times@b)\times@c$ are different in general. A cross product of three vectors without brackets has no meaning.
end

exq: NDA20240421066 | three unknown numbers

ext: E-28

pyq: KCET20240418111 KCET20200730084 IAT20220703041 NDA20250413027 CUET20230702S3-038
pyqi: ISC2026I-Q15-01 ISC2020-Q16A

sum:
- $[@a\ @b\ @c]=@a\cdot(@b\times@c)$ is the determinant of the three rows of components.
- Its absolute value is the volume of the box. The tetrahedron has one sixth of it.
- $[@a\ @b\ @c]=0$ exactly when the three vectors are coplanar.
- $@a\times(@b\times@c)=(@a\cdot@c)@b-(@a\cdot@b)@c$: "middle one first".
end

dppx: NDA20210418074 KCET20180418070 NDA20220904068 NDA20260913066 CUET20260519S1-042

own:
L1 | Find \([\hat i\ \hat k\ \hat j]\). || \(-1\)
L1 | Find the volume of the parallelepiped with the edges \(2\hat i+3\hat j\), \(\hat i+\hat j+\hat k\) and \(\hat i-\hat k\). || 4
L2 | The vectors \(\hat i+2\hat j+3\hat k\), \(\lambda\hat i+\hat j\) and \(3\hat i+\hat j+2\hat k\) are coplanar. Find \(\lambda\). || \(-7\)
L2 | If \([\vec a\ \vec b\ \vec c]=3\), find \([2\vec a\ \ \vec b+\vec a\ \ \vec c-\vec b]\). || 6
L2 | Are the points \(A(1,0,0)\), \(B(0,1,0)\), \(C(0,0,1)\) and \(D(1,1,-1)\) coplanar? || Yes
L2 | Find the volume of the tetrahedron with the vertices \(O(0,0,0)\), \(A(2,0,0)\), \(B(1,3,0)\) and \(C(1,1,4)\). || 4
L2 | Find \(\hat i\times(\hat j\times\hat k)+\hat j\times(\hat k\times\hat i)+\hat k\times(\hat i\times\hat j)\). || \(\vec0\)
L3 | \(\vec a,\vec b\) are perpendicular unit vectors. Find \(|\vec a\times(\vec a\times\vec b)|\). || 1
L2 | If \([\vec a\ \vec b\ \vec c]=4\), find \([\vec a\times\vec b\ \ \vec b\times\vec c\ \ \vec c\times\vec a]\). || 16
end

npown:
L1 | Find \([\hat i\ \hat j\ \hat k]\). || 1
L1 | Find \(\vec a\cdot(\vec a\times\vec b)\). || 0
L2 | Find the volume of the parallelepiped with the edges \(\hat i+\hat j+\hat k\), \(\hat i-\hat j+\hat k\) and \(\hat i+\hat j-\hat k\). || 4
L2 | Find \(\lambda\) if \(2\hat i-\hat j+\hat k\), \(\hat i+2\hat j-3\hat k\) and \(3\hat i+\lambda\hat j+5\hat k\) are coplanar. || \(-4\)
L2 | The volume of the parallelepiped on \(\vec a,\vec b,\vec c\) is 5. Find the volume of the one on \(2\vec a,3\vec b,\vec c\). || 30
L2 | Are the points \((0,-1,0)\), \((2,1,-1)\), \((1,1,1)\) and \((3,3,0)\) coplanar? || Yes
L2 | Find \(\hat i\times(\hat i\times\hat j)\). || \(-\hat j\)
L2 | \(\vec a=\hat i+\hat j\), \(\vec b=\hat j+\hat k\), \(\vec c=\hat k+\hat i\). Find \(\vec a\times(\vec b\times\vec c)\). || \(\hat j-\hat i\)
L3 | If \([\vec a\ \vec b\ \vec c]=2\), find \([\vec a+\vec b\ \ \vec b+\vec c\ \ \vec c+\vec a]\). || 4
L3 | \(|\vec a|=2\), \(|\vec b|=3\), \(|\vec c|=4\) and the three vectors are perpendicular in pairs. Find \(|[\vec a\ \vec b\ \vec c]|\). || 24
L3 | The volume of a tetrahedron on \(\hat i\), \(\hat i+\hat j\) and \(\hat i+\hat j+m\hat k\) is \(\frac12\), and \(m>0\). Find \(m\). || 3
end
