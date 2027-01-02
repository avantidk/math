cover: l1c
about:
A group is a set with one operation that can always be undone. Numbers with addition, rotations of a figure, shuffles of cards and invertible matrices are all groups.
Group theory finds the rules that all of them share. One proof then works for numbers, for matrices and for permutations at the same time.
IIT JAM asked 52 questions from this chapter in the seven papers from 2020 to 2026. CUET-PG asks it too. CSIR-NET and GATE build on the same ideas.
end
need:
- Sets, functions, one-one and onto maps
- Division with remainder, gcd and lcm, congruence modulo $n$
- Multiplication, determinant and inverse of matrices
- Complex numbers in the form $e^{i\theta}$
end
part: 1-2 | Groups and cyclic groups | The definition, the standard examples, the order of an element, and the groups that one element produces.
part: 3-3 | Permutation groups | Cycles, orders, even and odd permutations, and how to count them. IIT JAM asked 12 questions on $S_n$ from 2021 to 2025, most of them counts.
part: 4-5 | Subgroups, cosets and quotients | Lagrange's theorem, normal subgroups and the quotient group. These theorems decide most of the "which statement is true" questions.
part: 6-6 | Maps between groups | Homomorphisms, kernels, the isomorphism theorem, and counting homomorphisms. IIT JAM asks more questions from here than from any other part.

# 1 | Groups: Abelian and Non-abelian
> Check the group axioms for a given set and operation.
> Know the standard groups: $\Z_n$, $U(n)$, matrix groups, $D_n$, $Q_8$ and the Klein four-group.
> Find the order of an element and of its powers.
> Prove that a group is abelian, and find the centre of a group.
> Work in a direct product.

start: When is 9 + 5 equal to 2?
It is 9 o'clock. Five hours later the clock shows 2, not 14. On a clock we add and then throw away every full round of 12. In this arithmetic every step can be undone: to undo "5 hours later", go 7 hours later. A set with an operation that can always be undone is a **group**.
end

## Binary operations

def: Binary operation
A **binary operation** $*$ on a set $S$ gives for every ordered pair $a,b\in S$ exactly one element $a*b$ of $S$. We also say: $S$ is **closed** under $*$.
end

- Addition is a binary operation on $\Z$.
- Subtraction is not a binary operation on $\N$, because $2-5\notin\N$.
- Division is not a binary operation on $\Q$, because $a\div0$ does not exist.

fig: l1a | $9+5=2$ in $\Z_{12}$

## What is a group?

def: Group
A set $G$ with a binary operation $*$ is a **group** when
- $(a*b)*c=a*(b*c)$ for all $a,b,c\in G$ (**associative**)
- there is $e\in G$ with $a*e=e*a=a$ for all $a\in G$ (**identity**)
- for every $a\in G$ there is $b\in G$ with $a*b=b*a=e$ (**inverse**, $b=a^{-1}$)

The group is **abelian** when also $a*b=b*a$ for all $a,b\in G$. Otherwise it is **non-abelian**.
The **order** $|G|$ is the number of elements of $G$.
end

We write $ab$ for $a*b$. In a group with the sign $+$ we write $-a$ for the inverse and $na$ for $a+a+\dots+a$.

note: Three sets that are not groups
- $(\Z,\cdot)$: $2$ has no inverse in $\Z$.
- $(\Q,\cdot)$: $0$ has no inverse. Without $0$ it is a group.
- $(\Z,-)$: subtraction is not associative, $(5-3)-1\ne5-(3-1)$.
end

exs: CUET-PG, 21 March 2024 Shift 2
Let $S$ denote the set of all real numbers except $-1$. Define the binary operation $*$ on $S$ as $a*b=a+b+ab$. Then the solution of the equation $2*x*3=7$ is
opt: $-\dfrac13$ ;; $-\dfrac12$ ;; $\dfrac75$ ;; $\dfrac76$
ans: A
sol:
$1+a*b=1+a+b+ab=(1+a)(1+b)$. So the operation only multiplies the numbers $1+a$ and $1+b$.
$1+2*x*3=(1+2)(1+x)(1+3)=12(1+x)$
$12(1+x)=1+7=8\Rightarrow1+x=\dfrac23\Rightarrow x=-\dfrac13$
The correct option is (A).
end

trick: Find the hidden multiplication
For $a*b=a+b+ab$ write $1+a*b=(1+a)(1+b)$. The identity is $0$, and the inverse of $a$ is $\dfrac1{1+a}-1=-\dfrac a{1+a}$.
For $a*b=a+b-ab$ write $1-a*b=(1-a)(1-b)$. Here $1$ must be left out of the set.
end

## The groups you must know

- **Numbers with addition:** $\Z,\Q,\R,\C$. All are infinite and abelian.
- **Numbers with multiplication:** $\Q^*,\R^*,\C^*$ (without $0$), and $\R^+$.
- **Residues:** $\Z_n=\{0,1,\dots,n-1\}$ with addition modulo $n$. It has $n$ elements.
- **Units:** $U(n)=\{k:1\le k\le n,\ \gcd(k,n)=1\}$ with multiplication modulo $n$. It has $\varphi(n)$ elements.
- **Roots of unity:** the $n$ complex numbers with $z^n=1$, with multiplication.
- **Klein four-group:** $V_4=\{e,a,b,ab\}$, where every element is its own inverse.
- **Matrices with multiplication:** $GL_n(\R)$ (determinant $\ne0$) and $SL_n(\R)$ (determinant $1$). They are non-abelian for $n\ge2$.
- **Permutations:** $S_n$, all $n!$ one-one maps of $\{1,\dots,n\}$ onto itself. It is non-abelian for $n\ge3$.
- **Symmetries:** $D_n$, the $2n$ symmetries of a regular polygon with $n$ sides, $n\ge3$.
- **Quaternions:** $Q_8=\{\pm1,\pm i,\pm j,\pm k\}$ with $i^2=j^2=k^2=-1$, $ij=k$, $ji=-k$.

fig: l1b | The tables of $\Z_4$ and $V_4$

A finite group can be written as a table. In a group table every element stands exactly once in every row and in every column. The group is abelian exactly when the table is symmetric about its main diagonal.

exq: JAM2026MA-Q30 | symmetric difference

## First results

thm: What follows from the axioms
In every group:
- the identity is unique, and every element has only one inverse
- $ab=ac\Rightarrow b=c$ and $ba=ca\Rightarrow b=c$ (**cancellation**)
- $(ab)^{-1}=b^{-1}a^{-1}$
- $ax=b$ has exactly one solution, $x=a^{-1}b$
end

proof: these four results
Let $e$ and $f$ be identities. Then $e=ef=f$.
Let $b$ and $c$ be inverses of $a$. Then $b=be=b(ac)=(ba)c=ec=c$.
Let $ab=ac$. Multiply by $a^{-1}$ from the left: $b=c$. The other rule is proved from the right.
$(ab)(b^{-1}a^{-1})=a(bb^{-1})a^{-1}=aa^{-1}=e$. So $b^{-1}a^{-1}$ is the inverse of $ab$.
$a(a^{-1}b)=b$, so $a^{-1}b$ is a solution. By cancellation there is no second one.
end

thm: Two tests for abelian groups
- If $x^2=e$ for all $x\in G$, then $G$ is abelian.
- If $(ab)^2=a^2b^2$ for all $a,b\in G$, then $G$ is abelian.
end

proof: both tests
Let $x^2=e$ for all $x$. Then every element is its own inverse: $x=x^{-1}$.
So $ab=(ab)^{-1}=b^{-1}a^{-1}=ba$.
For the second test write $(ab)^2=a^2b^2$ as $abab=aabb$.
Cancel $a$ on the left and $b$ on the right: $ba=ab$.
end

note: $x^3=e$ is not enough
There is a non-abelian group of order $27$ with $x^3=e$ for all $x$: the matrices $\begin{pmatrix}1&a&b\\0&1&c\\0&0&1\end{pmatrix}$ with entries in $\Z_3$.
end

## The order of an element

def: Order of an element
The **order** $o(a)$ is the smallest positive integer $n$ with $a^n=e$. If there is no such $n$, then $a$ has **infinite order**.
end

In $\Z_{12}$ the "powers" are multiples: $o(8)=3$, because $8,\ 16=4,\ 24=0$.

thm: Rules for orders
Let $o(a)=n$.
- $a^k=e$ exactly when $n$ divides $k$.
- $o(a^k)=\dfrac n{\gcd(n,k)}$
- $o(a^{-1})=o(a)$, $o(bab^{-1})=o(a)$ and $o(ab)=o(ba)$
end

proof: the rules for orders
Divide $k$ by $n$: $k=qn+r$ with $0\le r<n$. Then $a^k=(a^n)^qa^r=a^r$.
This is $e$ only for $r=0$, because $n$ is the smallest positive exponent. So $a^k=e$ means $n\mid k$.
Let $d=\gcd(n,k)$. $(a^k)^m=e$ means $n\mid km$, that is, $\dfrac nd$ divides $\dfrac kd\,m$.
$\dfrac nd$ and $\dfrac kd$ have no common factor, so $\dfrac nd\mid m$. The smallest such $m$ is $\dfrac nd$.
$(a^{-1})^m=(a^m)^{-1}$, so $a^m$ and $(a^{-1})^m$ become $e$ at the same time.
$(bab^{-1})^m=ba^mb^{-1}$, which is $e$ exactly when $a^m=e$.
$ab=a(ba)a^{-1}$. So $ab$ and $ba$ have the same order.
end

ex: Order of a power
In a group, $o(a)=30$. Find the orders of $a^{12}$, $a^{18}$ and $a^{7}$. How many of the elements $a,a^2,\dots,a^{30}$ have order $30$?
sol:
$\gcd(30,12)=6\Rightarrow o(a^{12})=5$
$\gcd(30,18)=6\Rightarrow o(a^{18})=5$
$\gcd(30,7)=1\Rightarrow o(a^7)=30$
$o(a^k)=30$ needs $\gcd(30,k)=1$. So there are $\varphi(30)=30\cdot\dfrac12\cdot\dfrac23\cdot\dfrac45=8$ such elements.
end

note: The order of a product
If $ab=ba$ and $\gcd(o(a),o(b))=1$, then $o(ab)=o(a)\,o(b)$. Without $ab=ba$ nothing can be said:
- $A=\begin{pmatrix}0&-1\\1&0\end{pmatrix}$ has order $4$ and $B=\begin{pmatrix}0&1\\-1&-1\end{pmatrix}$ has order $3$.
- $AB=\begin{pmatrix}1&1\\0&1\end{pmatrix}$ has infinite order, because $(AB)^n=\begin{pmatrix}1&n\\0&1\end{pmatrix}$.
end

thm: Groups of even order
A finite group of even order has an element of order $2$. The number of elements of order $2$ is odd.
end

proof: pair every element with its inverse
fig: l1d | Pairs $x,\,x^{-1}$ in a group of order $10$
Put $x$ and $x^{-1}$ into one pair when $x\ne x^{-1}$. These elements are even in number.
The other elements satisfy $x=x^{-1}$, that is, $x^2=e$. So their number is even too, because $|G|$ is even.
One of them is $e$. So the number of elements of order $2$ is odd, and it is at least $1$.
end

## Non-abelian groups: the symmetries of a polygon

fig: l1c | The eight symmetries of the square

A square comes back to its own place under $4$ rotations and $4$ reflections. Together they form the **dihedral group** $D_4$ of order $8$.

def: The dihedral group $D_n$
Let $r$ be the rotation by $\dfrac{360^\circ}n$ and $s$ a reflection. Then
\[ D_n=\{e,r,\dots,r^{n-1},\,s,rs,\dots,r^{n-1}s\},\qquad r^n=s^2=e,\qquad sr=r^{-1}s \]
end

Every $r^ks$ is a reflection, so it has order $2$. The rule $sr=r^{-1}s$ shows that $D_n$ is non-abelian for $n\ge3$.

ex: Elements of order 2 in a dihedral group
Find the number of elements of order $2$ in $D_5$, $D_6$ and $D_{12}$.
sol:
All $n$ reflections have order $2$.
A rotation $r^k$ has order $2$ only for $n$ even and $k=\dfrac n2$.
$D_5$: $5$ elements. $D_6$: $6+1=7$ elements. $D_{12}$: $12+1=13$ elements.
end

## The centre of a group

def: Centre and centraliser
- The **centre** $Z(G)=\{z\in G:zg=gz\text{ for all }g\in G\}$ holds the elements that commute with everything.
- The **centraliser** $C(a)=\{g\in G:ga=ag\}$ holds the elements that commute with $a$.
end

Both are groups themselves. $G$ is abelian exactly when $Z(G)=G$.

- $Z(S_n)=\{e\}$ for $n\ge3$.
- $Z(D_n)=\{e\}$ for $n$ odd, and $Z(D_n)=\{e,r^{n/2}\}$ for $n$ even.
- $Z(Q_8)=\{1,-1\}$.
- $Z(GL_n(\R))$ holds only the matrices $\lambda I$ with $\lambda\ne0$.

ex: The centre of a dihedral group
Show that $Z(D_n)=\{e,r^{n/2}\}$ when $n\ge4$ is even.
sol:
A reflection $r^ks$ does not commute with $r$: $r\cdot r^ks=r^{k+1}s$, but $r^ks\cdot r=r^{k-1}s$. They are equal only if $r^2=e$, and $n\ge4$.
A rotation $r^k$ commutes with all rotations. It must also commute with $s$: $sr^k=r^{-k}s=r^ks$.
So $r^{2k}=e$, that is, $n\mid2k$. This gives $k=0$ or $k=\dfrac n2$.
$\Rightarrow Z(D_n)=\{e,r^{n/2}\}$
end

## Direct products

def: External direct product
For groups $G$ and $H$, the set $G\times H$ of all pairs $(g,h)$ is a group with $(g,h)(g',h')=(gg',hh')$. It has $|G||H|$ elements.
end

thm: Order in a direct product
\[ o\big((g,h)\big)=\operatorname{lcm}\big(o(g),o(h)\big) \]
end

proof: the order is the lcm
$(g,h)^m=(g^m,h^m)$. This is $(e,e)$ exactly when $o(g)\mid m$ and $o(h)\mid m$.
The smallest positive common multiple of both orders is their lcm.
end

ex: Counting in a direct product
In $\Z_8\times\Z_{12}$ find the order of $(6,10)$ and the number of elements of order $2$.
sol:
$o(6)=\dfrac8{\gcd(8,6)}=4$ and $o(10)=\dfrac{12}{\gcd(12,10)}=6$. So $o\big((6,10)\big)=\operatorname{lcm}(4,6)=12$.
$2(x,y)=(0,0)$ has $2$ solutions $x=0,4$ and $2$ solutions $y=0,6$. These are $4$ pairs.
One pair is the identity. So there are $4-1=3$ elements of order $2$.
end

trick: Count "order divides $m$" first
The number of solutions of $x^m=e$ is easy to count, and in a direct product these numbers multiply. Then subtract the solutions with a smaller order.
end

pyq: JAM2024MA-Q12 JAM2020MA-Q10

sum:
- Group: closed, associative, identity, inverse. Abelian: also $ab=ba$.
- $(ab)^{-1}=b^{-1}a^{-1}$, and cancellation holds on both sides.
- $x^2=e$ for all $x$ makes the group abelian.
- $a^k=e\Leftrightarrow o(a)\mid k$, and $o(a^k)=\dfrac n{\gcd(n,k)}$ for $o(a)=n$.
- $o(bab^{-1})=o(a)$ and $o(ab)=o(ba)$.
- A group of even order has an odd number of elements of order $2$.
- $D_n$ has $2n$ elements: $r^n=s^2=e$, $sr=r^{-1}s$.
- $o\big((g,h)\big)=\operatorname{lcm}(o(g),o(h))$
end

past:
L1 | 5 June 2023 Shift 1 | Which one of the following is **wrong**? || The set $\Z$ of integers forms a group with respect to the usual addition of integers. ;; Let $G$ be the set $\{1,-1\}$. Then it forms a group under multiplication. ;; The set of all non-zero complex numbers forms a group under multiplication. ;; The set $\Q$ of rational numbers forms a group with respect to the usual multiplication of rational numbers. || D || Look for an element without an inverse.
L1 | 5 June 2023 Shift 1 | If the matrices $\begin{pmatrix}1&0\\0&0\end{pmatrix},\begin{pmatrix}-1&0\\0&0\end{pmatrix},\begin{pmatrix}i&0\\0&0\end{pmatrix}$ and $\begin{pmatrix}-i&0\\0&0\end{pmatrix}$ form a group with respect to matrix multiplication, then which one of the following statements about the group thus formed is correct? || The group has no element of order 4. ;; The group has an element of order 3. ;; The group is non-abelian. ;; $\begin{pmatrix}-1&0\\0&0\end{pmatrix}$ is its own inverse. || D || Only the first entry matters, so calculate with $1,-1,i,-i$. The identity is the first matrix.
L2 | 5 June 2023 Shift 1 | In a group $G$, if $a^5=e$ and $aba^{-1}=b^2$ for $a,b\in G$, $b\ne e$, then $o(b)$ is equal to || $30$ ;; $32$ ;; $31$ ;; $25$ || C || Conjugate again and again: $a^kba^{-k}=b^{2^k}$. Put $k=5$.
end

own:
L1 | Find the identity of the group $\{5,15,25,35\}$ with multiplication modulo $40$. || $25$ || Try which element leaves $5$ unchanged modulo $40$.
L1 | On $\Q^+$ define $a*b=\dfrac{ab}3$. Find the inverse of $6$. || $\dfrac32$ || First find the identity from $a*e=a$.
L1 | Find the inverse of $7$ in $U(15)$. || $13$ || Solve $7x\equiv1$ modulo $15$.
L1 | Find the number of elements of the group $U(36)$. || $12$ || $\varphi(36)=36\left(1-\frac12\right)\left(1-\frac13\right)$.
L2 | How many elements of $D_{10}$, the symmetry group of a regular polygon with 10 sides, have order $2$? || $11$ || All reflections, and the half turn.
L2 | Find the number of elements of order $2$ in $\Z_2\times\Z_4\times\Z_6$. || $7$ || Count the solutions of $2x=0$ in each factor and multiply.
L2 | Find the order of the matrix $\begin{pmatrix}0&-1\\1&1\end{pmatrix}$ in $GL_2(\R)$. || $6$ || Its square is $A-I$. Find $A^3$.
L2 | In a group, $o(a)=5$ and $a^3b=ba^3$. Is it always true that $ab=ba$? || Yes || Write $a$ as a power of $a^3$.
L2 | Find the number of elements of order $3$ in $\Z_3\times\Z_9$. || $8$ || $3x=0$ has $3$ solutions in each factor.
L2 | How many elements $x$ of $D_6$ satisfy $x^3=e$? || $3$ || Reflections have order $2$, so only rotations can help.
L3 | In a group, $a^2=e$, $b^3=e$ and $ab=b^2a$, with $a\ne e$, $b\ne e$. Find the order of $ab$. || $2$ || In $(ab)(ab)$ write the first $ab$ as $b^2a$.
end

# 2 | Cyclic Groups
> Find all generators of a cyclic group.
> List all subgroups of $\Z_n$.
> Count the elements of each order.
> Decide whether $\Z_m\times\Z_n$ or $U(n)$ is cyclic.

start: Jumping around a round table
Twelve chairs stand around a table. You start at chair 0 and always jump 5 chairs forward. Do you visit all chairs? Yes. With jumps of 4 chairs you only see the chairs 0, 4 and 8, again and again. What is the difference between 5 and 4? This question is the whole lecture.
end

## The group made by one element

def: Subgroup and cyclic group
- A subset $H$ of $G$ that is a group with the operation of $G$ is a **subgroup**, $H\le G$. (More in Lecture 4.)
- $\gen a=\{a^k:k\in\Z\}$ is the **cyclic subgroup generated by** $a$. In additive groups $\gen a=\{ka:k\in\Z\}$.
- $G$ is **cyclic** when $G=\gen a$ for some $a\in G$. Then $a$ is a **generator**.
end

fig: l2a | In $\Z_{12}$ the element $5$ reaches all points, $4$ reaches only three

- $\Z=\gen1=\gen{-1}$ is an infinite cyclic group.
- $\Z_n=\gen1$ is a cyclic group of order $n$.
- The $n$-th roots of unity are $\gen{e^{2\pi i/n}}$.

thm: First facts
- $|\gen a|=o(a)$. A finite group $G$ is cyclic exactly when it has an element of order $|G|$.
- Every cyclic group is abelian.
- A cyclic group of order $n$ behaves exactly like $\Z_n$, and an infinite one like $\Z$.
end

proof: these facts
Let $o(a)=n$. By division with remainder every power of $a$ is one of $e,a,\dots,a^{n-1}$.
These are different: $a^i=a^j$ with $0\le i<j<n$ gives $a^{j-i}=e$ with $0<j-i<n$, which is impossible. So $|\gen a|=n$.
$a^ia^j=a^{i+j}=a^ja^i$. So a cyclic group is abelian.
The rule $a^ia^j=a^{i+j}$ says: to multiply, add the exponents modulo $n$. This is the addition of $\Z_n$. If $o(a)$ is infinite, all powers are different, and we have the addition of $\Z$.
end

note: Abelian does not mean cyclic
$V_4$ is abelian, but all its elements $\ne e$ have order $2$. No element has order $4$, so $V_4$ is not cyclic.
end

## Generators

thm: Which powers generate the group?
Let $G=\gen a$ with $|G|=n$. Then
\[ G=\gen{a^k}\ \Leftrightarrow\ \gcd(k,n)=1 \]
So $G$ has $\varphi(n)$ generators. The infinite cyclic group $\gen a$ has exactly two generators, $a$ and $a^{-1}$.
end

proof: the generators
$|\gen{a^k}|=o(a^k)=\dfrac n{\gcd(n,k)}$. This is $n$ exactly when $\gcd(n,k)=1$.
Now let $o(a)$ be infinite and $\gen{a^k}=\gen a$. Then $a=(a^k)^m$ for some $m$.
All powers of $a$ are different, so $km=1$ and $k=\pm1$.
end

To find $\varphi(n)$, use the different primes $p$ of $n$:
\[ \varphi(n)=n\prod_{p\mid n}\Big(1-\dfrac1p\Big) \]

exs: CUET-PG, 5 June 2023 Shift 1
Which of the following are generators of the multiplicative group $\{1,2,3,4,5,6\}$ under multiplication modulo $7$?
opt: 3 and 4 ;; 3 and 5 ;; 4 and 5 ;; 3, 4 and 5
ans: B
sol:
The group has order $6$. We need elements of order $6$, and there are $\varphi(6)=2$ of them.
Powers of $3$: $3,\ 2,\ 6,\ 4,\ 5,\ 1$. So $o(3)=6$ and $3$ is a generator.
The generators are $3^k$ with $\gcd(k,6)=1$: $3^1=3$ and $3^5=5$.
Powers of $4$: $4,\ 2,\ 1$. So $o(4)=3$ and $4$ is not a generator.
The correct option is (B).
end

trick: Find one generator, and you have all
When $a$ is one generator of a group of order $n$, the others are $a^k$ with $\gcd(k,n)=1$. You do not have to test the other elements.
end

## Subgroups of a cyclic group

thm: Subgroups of a cyclic group
Let $G=\gen a$.
- Every subgroup of $G$ is cyclic.
- If $|G|=n$, then for every divisor $d$ of $n$ there is **exactly one** subgroup of order $d$: $\gen{a^{n/d}}$. There are no other subgroups.
- The subgroups of $\Z$ are $m\Z=\gen m$ with $m=0,1,2,\dots$
end

proof: the subgroups of a cyclic group
Let $H\ne\{e\}$ be a subgroup, and let $m$ be the smallest positive integer with $a^m\in H$.
Take any $a^k\in H$ and divide: $k=qm+r$ with $0\le r<m$. Then $a^r=a^k(a^m)^{-q}\in H$.
$m$ is the smallest, so $r=0$ and $a^k=(a^m)^q$. Hence $H=\gen{a^m}$ is cyclic.
Let $|G|=n$. Since $a^n=e\in H$, the same division gives $m\mid n$. So $|H|=\dfrac nm=d$ is a divisor of $n$, and $m=\dfrac nd$ is fixed by $d$. So there is only one subgroup of order $d$.
Conversely, $\gen{a^{n/d}}$ has order $d$ for every $d\mid n$.
end

fig: l2b | The subgroups of $\Z_{12}$: one for each divisor of $12$

exq: JAM2022MA-Q45 | number of subgroups

trick: Reduce the generator to a divisor
In $\Z_n$: $\gen k=\gen{\gcd(k,n)}$. So $\gen{20}=\gen{4}$ in $\Z_{24}$, a subgroup of order $6$.
In $\Z$: $\gen a\cap\gen b=\gen{\operatorname{lcm}(a,b)}$ and $\gen a+\gen b=\gen{\gcd(a,b)}$.
end

## Counting elements of a given order

thm: Elements of order $d$
A cyclic group of order $n$ has $\varphi(d)$ elements of order $d$ for every divisor $d$ of $n$. Hence
\[ \sum_{d\mid n}\varphi(d)=n \]
end

proof: $\varphi(d)$ elements of order $d$
An element of order $d$ generates a subgroup of order $d$.
There is only one such subgroup, and it is cyclic. So all elements of order $d$ are its generators.
It has $\varphi(d)$ generators.
Every element of $G$ has exactly one order $d\mid n$. Add the numbers over all $d$: the sum is $n$.
end

fig: l2c | The elements of $\Z_{12}$ and their orders: $1+1+2+2+2+4=12$

exq: JAM2021MA-Q06 | elements of order 10

ex: Solutions of an equation in a cyclic group
Let $G$ be a cyclic group of order $60$. How many solutions has $x^{8}=e$? How many has $x^{24}=e$?
sol:
$x^8=e$ means $o(x)\mid8$. Also $o(x)\mid60$. So $o(x)\mid\gcd(8,60)=4$.
The elements with $o(x)\mid4$ form the only subgroup of order $4$. So there are $4$ solutions.
In the same way $\gcd(24,60)=12$, so $x^{24}=e$ has $12$ solutions.
In general, $x^m=e$ has $\gcd(m,n)$ solutions in a cyclic group of order $n$.
end

## When is a product cyclic?

thm: $\Z_m\times\Z_n$
$\Z_m\times\Z_n$ is cyclic exactly when $\gcd(m,n)=1$.
end

proof: the order of $(x,y)$
Let $\gcd(m,n)=1$. Then $o\big((1,1)\big)=\operatorname{lcm}(m,n)=mn$, and $(1,1)$ is a generator.
Let $\gcd(m,n)=d>1$. For every $(x,y)$ the number $\dfrac{mn}d$ is a multiple of $m$ and of $n$.
So $\dfrac{mn}d(x,y)=(0,0)$, and no element has the order $mn$. The group is not cyclic.
end

ex: Elements of order 4
Find the number of elements of order $4$ in $\Z_4\times\Z_8$, and the number of cyclic subgroups of order $4$.
sol:
$4(x,y)=(0,0)$: $4$ solutions in $\Z_4$ and $4$ in $\Z_8$, together $16$.
$2(x,y)=(0,0)$: $2\cdot2=4$ solutions.
So there are $16-4=12$ elements of order $4$.
Every cyclic subgroup of order $4$ has $\varphi(4)=2$ generators, and two such subgroups share no generator.
$\Rightarrow\dfrac{12}2=6$ cyclic subgroups of order $4$.
end

thm: When is $U(n)$ cyclic?
$U(n)$ is cyclic exactly for $n=1,2,4,p^k,2p^k$, where $p$ is an **odd** prime and $k\ge1$.
end

This result comes from number theory. Learn it without proof. In particular $U(8)$ and $U(12)$ are not cyclic: there $x^2=1$ for all $x$.

## Infinite groups: cyclic or not?

- $\Z$ is cyclic. Every infinite cyclic group has infinitely many subgroups.
- $\R$ and $\C$ are not cyclic, because a cyclic group is countable.
- $\Q$ is countable, but it is not cyclic either.

ex: $(\Q,+)$ is not cyclic
Show that $\Q$ with addition is not cyclic, but that two rational numbers always lie in one cyclic subgroup.
sol:
Let $\Q=\gen q$. Then $q\ne0$ and $\dfrac q2\in\Q$.
So $\dfrac q2=kq$ for some integer $k$. This gives $k=\dfrac12$, a contradiction.
For the second part, $\dfrac ab=ad\cdot\dfrac1{bd}$ and $\dfrac cd=bc\cdot\dfrac1{bd}$.
So both numbers lie in $\gen{\dfrac1{bd}}$.
end

Now look at the circle group $S^1=\{z\in\C:|z|=1\}$. Multiplication by $e^{2\pi i\theta}$ turns the circle by the part $\theta$ of a full turn.

fig: l2d | The powers of $e^{2\pi i\theta}$ for $\theta=\frac25$ and for $\theta=\sqrt2$

- If $\theta=\dfrac pq$ in lowest terms, then $\gen{e^{2\pi i\theta}}$ is finite with $q$ elements.
- If $\theta$ is irrational, no power comes back to $1$. The subgroup is infinite, and its points come close to every point of the circle.

note: Every proper subgroup cyclic
This does not make $G$ cyclic. In $V_4$ and in $S_3$ every proper subgroup is cyclic, but the groups are not.
end

pyq: JAM2025MA-Q39 JAM2020MA-Q29 GATE20260207-054

sum:
- $G=\gen a$: all elements are powers of $a$. Cyclic groups are abelian.
- $\gen a$ has order $n$: $\varphi(n)$ generators $a^k$ with $\gcd(k,n)=1$.
- One subgroup for every divisor of $n$, and all of them are cyclic.
- $\varphi(d)$ elements of order $d$ for every $d\mid n$.
- $x^m=e$ has $\gcd(m,n)$ solutions.
- $\Z_m\times\Z_n$ is cyclic $\Leftrightarrow\gcd(m,n)=1$.
- $U(n)$ is cyclic for $n=1,2,4,p^k,2p^k$ ($p$ odd).
- $\Z$ has the generators $\pm1$. $\Q$, $\R$ and $\C$ are not cyclic.
end

past:
L1 | 21 March 2024 Shift 2 | The number of generators of the additive group $\Z_{36}$ is || $6$ ;; $12$ ;; $18$ ;; $36$ || B || Count the numbers below $36$ that have no common factor with $36$.
L1 | 30 June 2023 Shift 3 | The order of $16$ in $(\Z_{24},+_{24})$ is || $2$ ;; $3$ ;; $4$ ;; $6$ || B || $o(k)=\dfrac n{\gcd(n,k)}$.
L1 | 5 June 2023 Shift 1 | Which one of the following is a cyclic group? || The set of non-zero square matrices of order $2\times2$ over $\R$ under matrix multiplication ;; The group of roots (real or complex) of the equation $x^n-1=0$, where $n$ is a natural number ;; The group $\Q\setminus\{0\}$ of non-zero rationals under multiplication ;; The group $\Q$ of rationals under addition || B || Which set is $\gen a$ for one element $a$? The first one is not even a group.
L1 | 30 June 2023 Shift 3 | Given below are two statements. **Statement I:** Every cyclic group is abelian. **Statement II:** $(\Z,+)$ is a cyclic group with $1$ and $-1$ as the only generators. Choose the correct answer. || Both statements are correct. ;; Both statements are incorrect. ;; Statement I is correct but Statement II is incorrect. ;; Statement I is incorrect but Statement II is correct. || A || $a^ia^j=a^{i+j}$. Which $m$ satisfy $1\in\gen m$?
L2 | 21 March 2024 Shift 2 | Which of the following are true? (1) Let $G=\gen a$ be a cyclic group of order $n$. Then $G=\gen{a^k}$ if and only if $\gcd(k,n)=1$. (2) Let $a$ be an element of order $n$ in a group $G$. If $a^k=e$, then $n$ divides $k$. (3) The centre of a group $G$ may not be a subgroup of $G$. (4) For each $a$ in a group $G$, the centraliser of $a$ is a subgroup of $G$. || (1), (2) and (4) only ;; (1), (2) and (3) only ;; (1), (2), (3) and (4) ;; (2), (3) and (4) only || A || Check whether the centre is closed and holds the inverses.
end

own:
L1 | How many subgroups has a cyclic group of order $100$? || $9$ || One for each divisor of $100$.
L1 | Find all generators of the subgroup of order $8$ of $\Z_{24}$. || $3,9,15,21$ || The subgroup is $\gen3$. Its generators are $3k$ with $k$ odd.
L2 | In $\Z$, write $\gen{12}\cap\gen{18}$ and $\gen{12}+\gen{18}$ with one generator each. || $\gen{36}$ and $\gen6$ || lcm and gcd.
L2 | Let $o(a)=24$. Find a generator of $\gen{a^{21}}\cap\gen{a^{10}}$. || $a^{6}$ || Reduce first: $\gen{a^{21}}=\gen{a^3}$ and $\gen{a^{10}}=\gen{a^2}$.
L2 | How many elements of $\Z_{10}\times\Z_{25}$ have order $5$? || $24$ || $5x=0$ has $5$ solutions in each factor.
L2 | A cyclic group has exactly $3$ subgroups: itself, $\{e\}$ and one of order $7$. Find the order of the group. || $49$ || The order has exactly three divisors.
L2 | Find the number of solutions of $x^{15}=e$ in a cyclic group of order $100$. || $5$ || $x^m=e$ has $\gcd(m,n)$ solutions.
L3 | How many cyclic subgroups of order $10$ has $\Z_{100}\times\Z_{25}$? || $6$ || Count the elements of order $10$ and divide by $\varphi(10)$.
L2 | For how many $n$ with $2\le n\le12$ is $U(n)$ **not** cyclic? || $2$ || Use the list $2,4,p^k,2p^k$.
end

# 3 | Permutation Groups
> Write a permutation as a product of disjoint cycles.
> Find its order and its sign.
> Count the permutations of a given cycle type.
> Find the permutations that commute with a given one.

start: Eight perfect shuffles
Split a pack of 52 cards into two equal halves and mix them perfectly: one card from the left, one from the right. Keep the top card on top. After 8 such shuffles the pack is in its old order again. A shuffle looks like disorder, but it is a permutation, and every permutation of a finite set has an order. This lecture shows how to find it quickly.
end

## The symmetric group

def: Permutation
A **permutation** of $\{1,2,\dots,n\}$ is a one-one map of this set onto itself. All $n!$ permutations form the **symmetric group** $S_n$. The operation is the composition of maps.
end

We write the images below the numbers:
\[ \sigma=\begin{pmatrix}1&2&3&4&5&6\\2&4&6&1&5&3\end{pmatrix}\quad\text{means}\quad\sigma(1)=2,\ \sigma(2)=4,\ \dots \]

note: Read a product from right to left
$\sigma\tau$ means: first $\tau$, then $\sigma$, because $(\sigma\tau)(x)=\sigma(\tau(x))$. Some books read from left to right. The order of an element and the counts below are the same for both.
end

fig: l3a | $\sigma\tau$ for $\tau=(1\ 2)$ and $\sigma=(2\ 3)$: first $\tau$, then $\sigma$

With $\tau=(1\ 2)$ and $\sigma=(2\ 3)$ we get $\sigma\tau=(1\ 3\ 2)$, but $\tau\sigma=(1\ 2\ 3)$. So $S_3$ is not abelian, and the same two elements show this for every $S_n$ with $n\ge3$.

## Cycles

def: Cycle
The **cycle** $(a_1\ a_2\ \dots\ a_r)$ maps $a_1\to a_2\to\dots\to a_r\to a_1$ and leaves all other numbers in their places. Its **length** is $r$. A cycle of length $2$ is a **transposition**.
end

thm: Disjoint cycles
Every permutation is a product of cycles without common numbers (**disjoint** cycles). Apart from the order of the factors there is only one way to write it. Disjoint cycles commute.
end

proof: follow the arrows
fig: l3b | $\sigma=(1\ 2\ 4)(3\ 6)(5)$
Start with $1$ and apply $\sigma$ again and again: $1,\sigma(1),\sigma^2(1),\dots$ The set is finite, so a number must repeat.
The first number that repeats is $1$ itself, because $\sigma$ is one-one: two different numbers never have the same image. So we get a closed cycle.
If a number is left, start again with it. It never enters an old cycle, for the same reason.
After finitely many cycles all numbers are used. $\sigma$ fixes every cycle, so there is only one way.
Two disjoint cycles move different numbers. So it does not matter which one acts first.
end

thm: Order of a permutation
The order of a permutation is the **lcm of the lengths** of its disjoint cycles.
end

proof: the lcm
A cycle of length $r$ returns to the start after $r$ steps and not before. So its order is $r$.
Disjoint cycles commute: $\sigma^m=c_1^m\,c_2^m\cdots c_k^m$.
The factors move different numbers. So $\sigma^m=e$ means $c_i^m=e$ for every $i$, that is, $m$ is a multiple of every length.
The smallest such $m$ is the lcm.
end

exs: CUET-PG, 5 June 2023 Shift 1
The order of the permutation $\begin{pmatrix}1&2&3&4&5&6\\2&4&6&5&1&3\end{pmatrix}$ is
opt: $1$ ;; $2$ ;; $4$ ;; $8$
ans: C
sol:
$1\to2\to4\to5\to1$ and $3\to6\to3$
So the permutation is $(1\ 2\ 4\ 5)(3\ 6)$.
Order $=\operatorname{lcm}(4,2)=4$
The correct option is (C).
end

trick: Is there an element of order $m$ in $S_n$?
Write $m$ as a product of prime powers, for example $60=4\cdot3\cdot5$. The cheapest permutation has cycles of these lengths. It needs $4+3+5=12$ numbers. So $S_n$ has an element of order $60$ exactly for $n\ge12$.
end

exq: JAM2024MA-Q07 | orders in $S_{13}$

The greatest order of an element of $S_n$:
\[ \begin{array}{c|cccccccc}n&3&4&5&6&7&8&9&10\\\hline\text{greatest order}&3&4&6&6&12&15&20&30\end{array} \]

## Counting by cycle type

thm: Number of permutations of a given type
Let a permutation of $n$ numbers have $m_k$ cycles of length $k$ (also count the fixed numbers as cycles of length $1$). The number of such permutations is
\[ \dfrac{n!}{1^{m_1}m_1!\;2^{m_2}m_2!\;3^{m_3}m_3!\cdots} \]
The number of cycles of length $r$ in $S_n$ is $\dfrac{n!}{r\,(n-r)!}$.
end

proof: count the ways of writing
Write the $n$ numbers in any order into the empty brackets of the given type. There are $n!$ ways.
The cycle $(a_1\ a_2\dots a_k)$ can start with any of its $k$ numbers. So each cycle of length $k$ is counted $k$ times.
The $m_k$ cycles of equal length can stand in any order, $m_k!$ ways.
Divide $n!$ by all these factors. For one $r$-cycle and $n-r$ fixed numbers this is $\dfrac{n!}{r\,(n-r)!}$.
end

The two tables that you need most:
\[ \begin{array}{l|ccccc}S_4&e&(1\ 2)&(1\ 2)(3\ 4)&(1\ 2\ 3)&(1\ 2\ 3\ 4)\\\hline\text{number}&1&6&3&8&6\\\text{order}&1&2&2&3&4\end{array} \]
\[ \begin{array}{l|ccccccc}S_5\text{, type}&1&2&2{+}2&3&3{+}2&4&5\\\hline\text{number}&1&10&15&20&20&30&24\\\text{order}&1&2&2&3&6&4&5\end{array} \]

exq: JAM2021MA-Q51 | elements of order 2

ex: Elements of order 6 in $S_6$
Find the number of elements of order $6$ in $S_6$.
sol:
The lengths must have the lcm $6$ and the sum $6$. The types are $6$ and $3+2+1$.
Type $6$: $\dfrac{6!}6=120$
Type $3+2+1$: $\dfrac{6!}{3\cdot2\cdot1}=120$
Together $120+120=240$.
end

## Even and odd permutations

Every cycle is a product of transpositions:
\[ (a_1\ a_2\dots a_r)=(a_1\ a_r)(a_1\ a_{r-1})\cdots(a_1\ a_2) \]
These are $r-1$ transpositions. So every permutation is a product of transpositions, in many different ways. But one thing never changes.

thm: The sign of a permutation
If a permutation is written as a product of transpositions in two ways, then both numbers of transpositions are even, or both are odd. So every permutation is either **even**, $\operatorname{sgn}\sigma=1$, or **odd**, $\operatorname{sgn}\sigma=-1$. Also
\[ \operatorname{sgn}(\sigma\tau)=\operatorname{sgn}\sigma\cdot\operatorname{sgn}\tau \]
end

proof: count the crossings
fig: l3c | $\sigma(1),\dots,\sigma(4)=3,1,4,2$ has three crossings
An **inversion** is a pair $i<j$ with $\sigma(i)>\sigma(j)$. In the picture with arrows it is a crossing.
Exchange two neighbouring values in the row $\sigma(1),\dots,\sigma(n)$. Only this one pair changes, so the number of inversions changes by $1$.
Two values with $k$ values between them are exchanged by $2k+1$ exchanges of neighbours. So every transposition changes the number of inversions by an odd number.
Start from the identity with $0$ inversions. After $t$ transpositions the number of inversions is even for even $t$ and odd for odd $t$.
The number of inversions belongs to $\sigma$ alone. So $t$ is always even or always odd. Writing one product after the other adds the numbers $t$, and this gives the product rule.
end

trick: The sign without transpositions
A cycle of **odd length is even**, and a cycle of **even length is odd**. For a product count only the cycles of even length: the permutation is odd exactly when their number is odd.
end

def: Alternating group
The even permutations form the **alternating group** $A_n$. For $n\ge2$ it has $\dfrac{n!}2$ elements.
end

proof: half of the permutations are even
Let $\tau=(1\ 2)$. The map $\sigma\mapsto\tau\sigma$ changes even permutations into odd ones and odd ones into even ones.
It is its own inverse, because $\tau\tau=e$. So it is one-one and onto.
Hence there are as many even permutations as odd ones, $\dfrac{n!}2$ of each kind.
end

The same proof works in every subgroup $H$ of $S_n$ with an odd element $\tau\in H$. So in a subgroup either all permutations are even, or exactly half of them.

ex: Order and sign together
Let $\sigma=(1\ 2\ 3\ 4)(3\ 4\ 5\ 6)$ in $S_6$. Find the order and the sign of $\sigma$ and of $\sigma^{2}$.
sol:
The cycles are not disjoint. Read from right to left:
$1\to1\to2$, $2\to2\to3$, $3\to4\to1$. So we have the cycle $(1\ 2\ 3)$.
$4\to5\to5$, $5\to6\to6$, $6\to3\to4$. So we have the cycle $(4\ 5\ 6)$.
$\sigma=(1\ 2\ 3)(4\ 5\ 6)$, order $\operatorname{lcm}(3,3)=3$. Both cycles have odd length, so $\sigma$ is even.
$\sigma^2=\sigma^{-1}=(1\ 3\ 2)(4\ 6\ 5)$ has order $3$ and is even.
end

## Conjugate permutations

thm: Conjugation changes only the names
\[ \tau\,(a_1\ a_2\dots a_r)\,\tau^{-1}=(\tau(a_1)\ \tau(a_2)\dots\tau(a_r)) \]
Two permutations in $S_n$ are conjugate exactly when they have the same cycle type.
end

proof: the rule for conjugation
Let $\sigma(a)=b$. Then $(\tau\sigma\tau^{-1})(\tau(a))=\tau(\sigma(a))=\tau(b)$.
So if $\sigma$ has the arrow $a\to b$, then $\tau\sigma\tau^{-1}$ has the arrow $\tau(a)\to\tau(b)$. Every cycle keeps its length.
Conversely, let $\sigma$ and $\rho$ have the same type. Write their cycles one below the other and let $\tau$ map the upper numbers to the lower ones.
Then $\tau\sigma\tau^{-1}=\rho$.
end

thm: Permutations that commute with $\sigma$
Let $\sigma\in S_n$ have $m_k$ cycles of length $k$. The number of $\tau\in S_n$ with $\tau\sigma=\sigma\tau$ is
\[ 1^{m_1}m_1!\;2^{m_2}m_2!\;3^{m_3}m_3!\cdots \]
end

proof: turn the cycles and exchange them
$\tau\sigma=\sigma\tau$ means $\tau\sigma\tau^{-1}=\sigma$. So $\tau$ must carry the cycles of $\sigma$ to cycles of $\sigma$ of the same length.
The $m_k$ cycles of length $k$ can be exchanged among themselves in $m_k!$ ways.
Each of them can be turned in $k$ ways. Together these are $k^{m_k}m_k!$ ways.
Multiply over all lengths $k$.
end

exq: JAM2021MA-Q27 | commuting with a 4-cycle

ex: Powers that are equal to one element
How many elements of $S_5$ commute with $(1\ 2)(3\ 4)$?
sol:
The type is $2+2+1$: $m_2=2$ and $m_1=1$.
Number $=2^2\cdot2!\cdot1=8$
Check: the number of elements of this type is $\dfrac{5!}8=15$, as in the table.
end

## Facts about $S_n$ and $A_n$

- $S_n$ is generated by all transpositions. It is also generated by $(1\ 2)$ and $(1\ 2\dots n)$.
- $A_n$ is generated by the cycles of length $3$, $n\ge3$.
- $Z(S_n)=\{e\}$ for $n\ge3$, and $Z(A_n)=\{e\}$ for $n\ge4$.
- $A_4$ has order $12$: $e$, three elements $(a\ b)(c\ d)$ and eight cycles of length $3$. It has no subgroup of order $6$ (Lecture 4).
- $A_n$ has no normal subgroup except $\{e\}$ and $A_n$ for $n\ge5$ (Lecture 5).

pyq: JAM2022MA-Q46 JAM2024MA-Q11 JAM2023MA-Q54

sum:
- Write every permutation first as a product of disjoint cycles.
- Order $=$ lcm of the cycle lengths.
- Number of a type: $\dfrac{n!}{\prod k^{m_k}m_k!}$. Number of $r$-cycles: $\dfrac{n!}{r(n-r)!}$.
- A cycle of length $r$ is a product of $r-1$ transpositions. Odd length is even, even length is odd.
- $|A_n|=\dfrac{n!}2$
- $\tau(a_1\dots a_r)\tau^{-1}=(\tau(a_1)\dots\tau(a_r))$. Conjugate $\Leftrightarrow$ same cycle type.
- Number of elements that commute with $\sigma$: $\prod k^{m_k}m_k!$
end

past:
L1 | 30 June 2023 Shift 3 | The order of the permutation $\begin{pmatrix}1&2&3&4&5&6&7&8&9\\2&4&6&1&7&3&8&9&5\end{pmatrix}$ is || $4$ ;; $8$ ;; $12$ ;; $6$ || C || Write it as a product of disjoint cycles first.
L1 | 21 March 2024 Shift 2 | Which of the following are correct? (1) Every permutation of a finite set can be written as a cycle or as a product of disjoint cycles. (2) The order of a permutation of a finite set is the greatest common divisor of the lengths of the cycles. (3) Every permutation in $S_n$, $n>1$, is a product of $2$-cycles. || (1) and (2) only ;; (2) only ;; (1) and (3) only ;; (1), (2) and (3) || C || One statement says gcd. What should it say?
end

own:
L1 | Find the sign of $(1\ 2\ 3)(4\ 5\ 6\ 7)(8\ 9)$. || Even || Count the cycles of even length.
L2 | Find the number of elements of order $5$ in $A_5$. || $24$ || Are the cycles of length $5$ even?
L2 | Find the number of elements of order $2$ in $A_6$. || $45$ || Only the type $2+2$ is even.
L2 | Let $\sigma=(1\ 2\ 3\ 4\ 5\ 6)$. Write $\sigma^2$ as a product of disjoint cycles. || $(1\ 3\ 5)(2\ 4\ 6)$ || Jump two places forward.
L2 | Find the least $n$ for which $S_n$ has an element of order $30$. || $10$ || $30=2\cdot3\cdot5$.
L3 | Find the number of elements of order $6$ in $S_5$ that commute with $(1\ 2\ 3)$. || $2$ || An element of order $6$ in $S_5$ has the type $3+2$.
L2 | Find the smallest positive $m$ with $\sigma^m=e$ for all $\sigma\in S_6$. || $60$ || lcm of all orders $1,\dots,6$.
L3 | How many $\tau\in S_4$ satisfy $\tau^2=(1\ 2)(3\ 4)$? || $2$ || Only a cycle of length $4$ has such a square. Which ones carry $1$ to $2$ in two steps?
end

# 4 | Subgroups and Lagrange's Theorem for Finite Groups
> Test whether a subset is a subgroup.
> Work with cosets and with the index.
> Use Lagrange's theorem for orders of elements and subgroups.
> Count with $|HK|$ to show that a subgroup is unique.

start: Equal rows
A teacher wants 12 students to stand in equal rows. Rows of 2, 3, 4 or 6 work, rows of 5 do not. A group behaves like this: every subgroup cuts the whole group into equal rows. So a group of order 12 can never have a subgroup of order 5. This simple idea is Lagrange's theorem, the most useful theorem of the chapter.
end

## Subgroups

def: Subgroup
A subset $H$ of a group $G$ is a **subgroup**, $H\le G$, when $H$ is a group with the operation of $G$. The subgroups $\{e\}$ and $G$ always exist. $H$ is **proper** when $H\ne G$.
end

thm: Subgroup tests
Let $H$ be a non-empty subset of $G$.
- **One step:** $H\le G$ exactly when $ab^{-1}\in H$ for all $a,b\in H$.
- **Finite $H$:** $H\le G$ exactly when $ab\in H$ for all $a,b\in H$.
end

proof: both tests
If $H$ is a subgroup, both conditions clearly hold.
Let $ab^{-1}\in H$ for all $a,b\in H$. Take $a=b$: $e\in H$. Take $a=e$: $b^{-1}\in H$.
Then $ab=a(b^{-1})^{-1}\in H$. So $H$ is closed and has the identity and all inverses. It is associative because $G$ is.
Now let $H$ be finite and closed. For $a\in H$ all powers $a,a^2,a^3,\dots$ lie in $H$. They cannot all be different, so $a$ has a finite order $n$.
Hence $e=a^n\in H$ and $a^{-1}=a^{n-1}\in H$.
end

ex: Three subsets of a group
Which of these are subgroups? (i) $H=\{z\in\C^*:|z|=1\}$ in $\C^*$; (ii) the matrices of determinant $2$ in $GL_2(\R)$; (iii) the elements $x$ with $x^2=e$ in an abelian group $G$.
sol:
(i) $|zw^{-1}|=\dfrac{|z|}{|w|}=1$. So $H$ is a subgroup.
(ii) The identity matrix has determinant $1$, so it is not in the set. Not a subgroup.
(iii) $(ab^{-1})^2=a^2(b^2)^{-1}=e$, because $G$ is abelian. So it is a subgroup.
In $S_3$ the set in (iii) has $4$ elements, $e$ and three transpositions. It is not a subgroup. So "abelian" is necessary.
end

The centre $Z(G)$, every centraliser $C(a)$ and every $\gen a$ are subgroups.

## Intersection, union and product

thm: New subgroups from old ones
Let $H,K\le G$.
- $H\cap K$ is always a subgroup.
- $H\cup K$ is a subgroup only if $H\subseteq K$ or $K\subseteq H$.
- $HK=\{hk:h\in H,k\in K\}$ is a subgroup exactly when $HK=KH$.
- If $H$ and $K$ are finite: $|HK|=\dfrac{|H||K|}{|H\cap K|}$.
end

proof: union and product
Let $H\cup K$ be a subgroup, and suppose there are $h\in H\setminus K$ and $k\in K\setminus H$.
$hk$ lies in $H$ or in $K$. If $hk\in H$, then $k=h^{-1}(hk)\in H$, a contradiction. If $hk\in K$, then $h=(hk)k^{-1}\in K$, a contradiction.
Let $HK$ be a subgroup. It is equal to the set of its inverses $(hk)^{-1}=k^{-1}h^{-1}$, and these fill $KH$. So $HK=KH$.
Let $HK=KH$. Then $(hk)(h'k')^{-1}=h(kk'^{-1})h'^{-1}\in HKH=HHK=HK$. So $HK$ is a subgroup.
For the number, there are $|H||K|$ pairs $(h,k)$. For $t\in H\cap K$ the pair $(ht,t^{-1}k)$ gives the same product $hk$. These are all pairs with this product, because $hk=h'k'$ gives $h^{-1}h'=kk'^{-1}\in H\cap K$.
So every product is counted $|H\cap K|$ times.
end

fig: l4a | The subgroups of $S_3$: three of order $2$, one of order $3$

In $S_3$ take $H=\{e,(1\ 2)\}$ and $K=\{e,(1\ 3)\}$. Then $|HK|=\dfrac{2\cdot2}1=4$. We will see now that $S_3$ has no subgroup of order $4$. So $HK$ is not a subgroup.

## Cosets

def: Coset and index
For $H\le G$ and $a\in G$ the set $aH=\{ah:h\in H\}$ is the **left coset** of $a$, and $Ha=\{ha:h\in H\}$ is the **right coset**. The number of different left cosets is the **index** $[G:H]$.
end

fig: l4b | The four cosets of $H=\gen4=\{0,4,8\}$ in $\Z_{12}$

thm: Cosets cut the group into equal parts
Let $H\le G$ and $a,b\in G$.
- $a\in aH$
- $aH=bH$ exactly when $a^{-1}b\in H$
- Two left cosets are equal, or they have no common element.
- Every coset has as many elements as $H$.
end

proof: these four results
$a=ae$ and $e\in H$. So $a\in aH$.
Let $aH=bH$. Then $b\in aH$, so $b=ah$ and $a^{-1}b=h\in H$. Conversely, $b=ah$ gives $bH=ahH=aH$.
Let $x$ be a common element of $aH$ and $bH$. By the second result $xH=aH$ and $xH=bH$. So $aH=bH$.
The map $h\mapsto ah$ from $H$ onto $aH$ is one-one by cancellation.
end

note: Cosets are not subgroups
Among all the left cosets of $H$ only $H$ itself contains $e$. So no other coset is a subgroup.
end

## Lagrange's theorem

thm: Lagrange's theorem
Let $G$ be a finite group and $H\le G$. Then $|H|$ divides $|G|$, and
\[ |G|=[G:H]\,|H| \]
end

proof: count the cosets
fig: l4c | $|G|=24$ and $|H|=6$: four cosets of six elements
Every element $a$ of $G$ lies in a coset, in $aH$.
Different cosets have no common element. So the cosets cut $G$ into separate parts.
There are $[G:H]$ parts, and every part has $|H|$ elements.
Count all elements: $|G|=[G:H]\,|H|$.
end

thm: What follows from Lagrange's theorem
Let $G$ be a finite group.
- $o(a)$ divides $|G|$, and $a^{|G|}=e$ for all $a\in G$.
- If $|G|$ is a prime number, then $G$ is cyclic and every $a\ne e$ is a generator.
- **Euler:** $\gcd(a,n)=1\Rightarrow a^{\varphi(n)}\equiv1\pmod n$
- **Fermat:** $p$ prime and $p\nmid a\Rightarrow a^{p-1}\equiv1\pmod p$
- If $K\le H\le G$, then $[G:K]=[G:H][H:K]$.
- If $\gcd(|H|,|K|)=1$, then $H\cap K=\{e\}$.
end

proof: these results
$o(a)=|\gen a|$ and $\gen a\le G$. So $o(a)\mid|G|$, and $a^{|G|}=e$.
Let $|G|=p$ and $a\ne e$. Then $o(a)\mid p$ and $o(a)>1$. So $o(a)=p$ and $G=\gen a$.
Use $a^{|G|}=e$ in $G=U(n)$ with $|U(n)|=\varphi(n)$. This is Euler's result, and $n=p$ gives Fermat's.
$\dfrac{|G|}{|K|}=\dfrac{|G|}{|H|}\cdot\dfrac{|H|}{|K|}$ gives the rule for the index.
$|H\cap K|$ divides both $|H|$ and $|K|$. So it is $1$ when their gcd is $1$.
end

ex: The last digit of a power
Find the last digit of $7^{222}$ and the remainder of $2^{100}$ when it is divided by $13$.
sol:
$|U(10)|=\varphi(10)=4\Rightarrow7^4\equiv1\pmod{10}$
$222=4\cdot55+2\Rightarrow7^{222}\equiv7^2=49\equiv9\pmod{10}$. The last digit is $9$.
Fermat: $2^{12}\equiv1\pmod{13}$ and $100=12\cdot8+4$
$\Rightarrow2^{100}\equiv2^4=16\equiv3\pmod{13}$. The remainder is $3$.
end

exq: JAM2020MA-Q60 | a group of order 57

## The converse is false

Lagrange's theorem does not say that there is a subgroup for every divisor.

ex: $A_4$ has no subgroup of order 6
Show that $A_4$ (order $12$) has no subgroup of order $6$.
sol:
Suppose $H\le A_4$ and $|H|=6$. Then $[A_4:H]=2$, so there are only two cosets, $H$ and $aH$ with $a\notin H$.
Let $a\notin H$. If $a^2\notin H$, then $a^2\in aH$, and so $a\in H$, a contradiction. So $a^2\in H$ for every $a\in A_4$.
Let $c$ be a cycle of length $3$. Then $c=c^4=(c^2)^2\in H$.
So $H$ contains all $8$ cycles of length $3$. But $|H|=6$, a contradiction.
end

The converse is true in two important cases:
- In a finite **abelian** group there is a subgroup for every divisor. In a cyclic group there is exactly one.
- **Cauchy's theorem:** if a prime number $p$ divides $|G|$, then $G$ has an element of order $p$.

Use Cauchy's theorem without proof. It fails for numbers that are not prime: $4$ divides $|V_4|$, but $V_4$ has no element of order $4$.

## Counting arguments

trick: Two large subgroups need too much room
Let $H\ne K$ be subgroups of prime order $p$. Then $H\cap K=\{e\}$, and $HK$ has $p^2$ elements. If $p^2>|G|$, this is impossible. So a group $G$ with $|G|<p^2$ has at most one subgroup of order $p$.
Example: a group of order $15$ has only one subgroup of order $5$, because $25>15$.
end

thm: Elements of order $p$
Let $p$ be a prime number. If $G$ has exactly $m$ subgroups of order $p$, then it has exactly $m(p-1)$ elements of order $p$.
end

proof: the subgroups share only $e$
Every subgroup of order $p$ is cyclic, and all its $p-1$ elements $\ne e$ have order $p$.
Two different subgroups of order $p$ have only $e$ in common. So no element is counted twice.
Every element $a$ of order $p$ lies in one of them, in $\gen a$.
end

exq: JAM2024MA-Q05 | a group of order 39

The groups of small order, up to renaming of the elements:
\[ \begin{array}{c|ccccccccccc}|G|&1&2&3&4&5&6&7&8&9&10&11\\\hline\text{number of groups}&1&1&1&2&1&2&1&5&2&2&1\end{array} \]

- Order $4$: $\Z_4$ and $V_4$. Order $6$: $\Z_6$ and $S_3$.
- Order $8$: $\Z_8$, $\Z_4\times\Z_2$, $\Z_2\times\Z_2\times\Z_2$, $D_4$, $Q_8$.
- Order $p^2$: $\Z_{p^2}$ and $\Z_p\times\Z_p$. Both are abelian.
- Order $2p$ ($p$ an odd prime): $\Z_{2p}$ and $D_p$.
- Order $pq$ with primes $p<q$ and $p\nmid q-1$: only $\Z_{pq}$.

So every group with at most $5$ elements is abelian, and $S_3$ is the smallest non-abelian group.

pyq: JAM2022MA-Q04 JAM2023MA-Q23 JAM2020MA-Q40

sum:
- Test: $H\ne\emptyset$ and $ab^{-1}\in H$. For a finite $H$ it is enough that $H$ is closed.
- $H\cap K$ is a subgroup. $H\cup K$ only if one contains the other. $HK$ only if $HK=KH$.
- $|HK|=\dfrac{|H||K|}{|H\cap K|}$
- $aH=bH\Leftrightarrow a^{-1}b\in H$. Cosets are equal or separate.
- Lagrange: $|G|=[G:H]\,|H|$. So $o(a)\mid|G|$ and $a^{|G|}=e$.
- Prime order $\Rightarrow$ cyclic.
- The converse is false: $A_4$ has no subgroup of order $6$.
- Cauchy: $p\mid|G|$, $p$ prime $\Rightarrow$ there is an element of order $p$.
end

past:
L1 | 5 June 2023 Shift 1 | Which one of the following statements is **wrong**? || The centre of a group $G$ is a subgroup of $G$. ;; The union of two subgroups is always a subgroup. ;; If $G$ is a finite group and $H$ is a subgroup of $G$, then $o(H)$ divides $o(G)$. ;; $HK$ is a subgroup of $G$ if and only if $HK=KH$. || B || Take $2\Z$ and $3\Z$ in $\Z$.
L1 | 30 June 2023 Shift 3 | Given below are two statements. **Statement I:** Let $G$ be a finite group and $H$ a subgroup of $G$. Then $|H|$ divides $|G|$. **Statement II:** Let $a$ be an element of a finite group $G$. Then $o(a)$ divides $|G|$. Choose the correct answer. || Both statements are true. ;; Both statements are false. ;; Statement I is true but Statement II is false. ;; Statement I is false but Statement II is true. || A || The second statement is the first one for $H=\gen a$.
L2 | 21 March 2024 Shift 2 | Which of the following statements is **not** correct? || There is a one-to-one correspondence between any two right cosets of a subgroup $H$ in a group $G$. ;; If $H,K$ are subgroups of $G$, then $HK$ is a subgroup of $G$ if and only if $HK=KH$. ;; If $H,K$ are subgroups of an abelian group $G$, then $HK$ is a subgroup of $G$. ;; If $H,K$ are subgroups of $G$, then $H\cap K$ may or may not be a subgroup of $G$. || D || One of them is about the intersection.
end

own:
L1 | A group $G$ has subgroups of order $4$ and $10$, and $|G|<50$. Find all possible values of $|G|$. || $20$, $40$ || $|G|$ is a common multiple of $4$ and $10$.
L1 | Find the index of the subgroup $\gen{15}$ in $\Z_{24}$. || $3$ || $\gen{15}=\gen{\gcd(15,24)}$.
L1 | Find the remainder when $3^{50}$ is divided by $7$. || $2$ || Fermat: $3^6\equiv1$ modulo $7$.
L2 | $H$ and $K$ are subgroups of $G$ with $|H|=12$ and $|K|=35$. Find $|H\cap K|$. || $1$ || It divides both orders.
L2 | $|G|=36$, $H,K\le G$ with $|H|=12$ and $|K|=18$. Find the smallest possible value of $|H\cap K|$. || $6$ || $|HK|\le36$.
L2 | A group has exactly $24$ elements of order $5$. How many subgroups of order $5$ has it? || $6$ || Each one has $4$ elements of order $5$.
L2 | Find the number of subgroups of order $2$ of $D_6$. || $7$ || Count the elements of order $2$.
L2 | $K\le H\le G$, $|K|=6$, $[G:H]=4$ and $|G|=120$. Find $[H:K]$. || $5$ || Find $|H|$ first.
L2 | A non-abelian group has order $10$. How many elements of order $2$ has it? || $5$ || There is only one subgroup of order $5$. No element has order $10$.
L3 | $G$ is a group of order $55$ that is not cyclic. How many elements of order $5$ has it? || $44$ || $11^2>55$, so there is only one subgroup of order $11$. Which order have the elements outside it?
L3 | How many subgroups has the group $\Z_2\times\Z_2\times\Z_2$? || $16$ || One of order $1$, one of order $8$. Count those of order $2$ and of order $4$.
end

# 5 | Normal Subgroups and Quotient Groups
> Decide whether a subgroup is normal.
> Build the quotient group and find orders in it.
> Use the centre and the class equation.
> Work with $\R/\Z$ and $\Q/\Z$.

start: Even and odd
Even plus odd is odd. Odd plus odd is even. You can say this without knowing the numbers. So "even" and "odd" are two big blocks, and the blocks themselves can be added like the two elements of $\Z_2$. When can we calculate with blocks in this way? Only when the block of $0$ is a **normal** subgroup.
end

## Normal subgroups

def: Normal subgroup
A subgroup $N$ of $G$ is **normal**, $N\nor G$, when $gN=Ng$ for all $g\in G$.
end

This does not mean $gn=ng$. It means: $gn=n'g$ for some $n'\in N$, which may be another element.

fig: l5a | $H=\{e,(1\ 2)\}$ in $S_3$: the left cosets and the right cosets are different, so $H$ is not normal

thm: Three ways to say "normal"
For $N\le G$ these statements are equivalent:
- $gN=Ng$ for all $g\in G$
- $gNg^{-1}=N$ for all $g\in G$
- $gng^{-1}\in N$ for all $g\in G$ and $n\in N$
end

proof: the three statements are equivalent
Multiply $gN=Ng$ by $g^{-1}$ from the right: $gNg^{-1}=N$. This step can be reversed.
The second statement clearly gives the third.
Let the third one hold. Then $gNg^{-1}\subseteq N$ for all $g$. Use it for $g^{-1}$: $g^{-1}Ng\subseteq N$, that is, $N\subseteq gNg^{-1}$.
Both together give $gNg^{-1}=N$.
end

thm: Subgroups that are always normal
- $\{e\}$, $G$, and every subgroup of the centre $Z(G)$
- every subgroup of an abelian group
- every subgroup of index $2$
- a subgroup that is the only one of its order
- the intersection of normal subgroups
end

proof: index 2, and the only one of its order
Let $[G:N]=2$. If $g\in N$, then $gN=N=Ng$.
If $g\notin N$, then there are only two left cosets, $N$ and $gN$. So $gN=G\setminus N$. In the same way $Ng=G\setminus N$. So $gN=Ng$.
Let $N$ be the only subgroup of order $n$. $gNg^{-1}$ is also a subgroup of order $n$. So $gNg^{-1}=N$.
end

- $A_n\nor S_n$, because the index is $2$.
- The rotations $\gen r\nor D_n$, because the index is $2$.
- $SL_n(\R)\nor GL_n(\R)$, because $\det(gng^{-1})=\det n=1$.

note: Two common mistakes
- "Normal in normal" does not give normal. $\{e,(1\ 2)(3\ 4)\}\nor V\nor A_4$ with $V=\{e,(1\ 2)(3\ 4),(1\ 3)(2\ 4),(1\ 4)(2\ 3)\}$, but the first one is not normal in $A_4$.
- "All subgroups are normal" does not give abelian. In $Q_8$ all subgroups are normal, but $ij\ne ji$.
end

## Conjugacy classes and the class equation

def: Conjugacy class
The **conjugacy class** of $a$ is $cl(a)=\{gag^{-1}:g\in G\}$. The classes cut $G$ into separate parts.
end

thm: The class equation
For a finite group $G$:
\[ |cl(a)|=[G:C(a)]\qquad\text{and}\qquad|G|=|Z(G)|+\sum[G:C(a_i)] \]
In the sum stands one $a_i$ from every class with more than one element.
end

proof: the size of a class
$gag^{-1}=hah^{-1}$ means $(h^{-1}g)a=a(h^{-1}g)$, that is, $h^{-1}g\in C(a)$.
This is the same as $gC(a)=hC(a)$. So there are as many conjugates as left cosets of $C(a)$.
$a$ is alone in its class exactly when $gag^{-1}=a$ for all $g$, that is, $a\in Z(G)$.
Add the sizes of all classes. The classes with one element give $|Z(G)|$.
end

thm: Groups of prime power order
Let $p$ be a prime number.
- If $|G|=p^n$ with $n\ge1$, then $Z(G)\ne\{e\}$.
- Every group of order $p^2$ is abelian.
- A non-abelian group of order $p^3$ has $|Z(G)|=p$.
end

We prove this after the quotient group.

trick: Normal subgroups are unions of classes
$N$ is normal exactly when it is a subgroup that is made of full classes. So write down the sizes of the classes, always take $\{e\}$, and look for sums that divide $|G|$.
end

ex: The normal subgroups of $S_4$
Find all normal subgroups of $S_4$.
sol:
The classes are the cycle types. Their sizes are $1,\ 6,\ 3,\ 8,\ 6$.
A normal subgroup has order $1+\dots$, a divisor of $24$. The possible sums are $1$, $1+3=4$, $1+3+8=12$ and $24$.
$1+3$: $V=\{e,(1\ 2)(3\ 4),(1\ 3)(2\ 4),(1\ 4)(2\ 3)\}$ is a subgroup.
$1+3+8$: this is $A_4$.
So the normal subgroups are $\{e\},V,A_4,S_4$.
end

fig: l5b | The classes of $S_4$ and its normal subgroups

With the same method: the classes of $A_5$ have the sizes $1,12,12,15,20$. No sum with $1$ is a proper divisor of $60$. So $A_5$ has no normal subgroups except $\{e\}$ and $A_5$. Such a group is called **simple**.

## The quotient group

def: Quotient group
Let $N\nor G$. The set $G/N$ of all cosets is a group with
\[ (aN)(bN)=abN \]
Its identity is $N$, the inverse of $aN$ is $a^{-1}N$, and $|G/N|=\dfrac{|G|}{|N|}$ for finite $G$.
end

proof: the product does not depend on the names of the cosets
Let $aN=a'N$ and $bN=b'N$. Then $a'=an_1$ and $b'=bn_2$ with $n_1,n_2\in N$.
$a'b'=an_1bn_2=ab\,(b^{-1}n_1b)\,n_2$.
$N$ is normal, so $b^{-1}n_1b\in N$. Hence $a'b'\in abN$ and $a'b'N=abN$.
The group axioms now follow from those of $G$.
Conversely, if the product is well defined, then $(gN)(nN)(g^{-1}N)=gng^{-1}N$ must be $N$. So $gng^{-1}\in N$, and $N$ is normal.
end

fig: l5c | The table of $S_3$ in blocks. With $A_3$ every block has one colour. With $H=\{e,(1\ 2)\}$ the blocks are mixed.

thm: Orders in a quotient group
- $o(aN)$ is the smallest positive $k$ with $a^k\in N$. It divides $o(a)$.
- If $G$ is abelian or cyclic, then so is $G/N$.
end

proof: the order of $aN$
$(aN)^k=a^kN$. This is $N$ exactly when $a^k\in N$.
$a^{o(a)}=e\in N$. So $o(aN)$ divides $o(a)$.
$(aN)(bN)=abN=baN=(bN)(aN)$ for abelian $G$. If $G=\gen g$, then $G/N=\gen{gN}$.
end

ex: An order in a quotient group
Find the order of $14+\gen8$ in $\Z_{24}/\gen8$, and the order of this quotient group.
sol:
$\gen8=\{0,8,16\}$. So the quotient group has $\dfrac{24}3=8$ elements.
The order is the smallest $k$ with $14k\in\gen8$, that is, $8\mid14k$.
$8\mid14k\Leftrightarrow4\mid7k\Leftrightarrow4\mid k$
The order is $4$.
end

thm: The $G/Z(G)$ theorem
If $G/Z(G)$ is cyclic, then $G$ is abelian.
So for a non-abelian group, $|G/Z(G)|$ is never $1$ and never a prime number.
end

proof: the $G/Z(G)$ theorem
Write $Z=Z(G)$ and let $G/Z=\gen{gZ}$. Then every $x\in G$ lies in some coset $g^mZ$.
So $x=g^mz$ and $y=g^nw$ with $z,w\in Z$.
$xy=g^mzg^nw=g^{m+n}zw=g^nwg^mz=yx$, because $z$ and $w$ commute with everything.
So $G$ is abelian. Then $Z=G$ and the quotient has only one element.
A group of prime order is cyclic. So $|G/Z|$ cannot be a prime number.
end

proof: the results for the orders $p^n$, $p^2$ and $p^3$
In the class equation $[G:C(a_i)]>1$ divides $p^n$. So each of these numbers is a multiple of $p$.
$|G|$ is a multiple of $p$ too. So $|Z(G)|$ is a multiple of $p$, and $Z(G)\ne\{e\}$.
Let $|G|=p^2$. Then $|Z(G)|$ is $p$ or $p^2$. If it is $p$, then $|G/Z(G)|=p$, which is impossible. So $Z(G)=G$.
Let $|G|=p^3$ and $G$ non-abelian. $|Z(G)|$ is not $p^3$ and not $p^2$, because then $|G/Z(G)|=p$. So $|Z(G)|=p$.
end

ex: The quotient of $D_4$ by its centre
Show that $D_4/Z(D_4)$ is the Klein four-group.
sol:
$Z(D_4)=\{e,r^2\}$, so the quotient has $\dfrac82=4$ elements.
$D_4$ is non-abelian. So the quotient is not cyclic.
A group of order $4$ that is not cyclic is $V_4$.
end

## The quotients $\R/\Z$ and $\Q/\Z$

In $\R/\Z$ two real numbers are equal when their difference is an integer. Only the part after the decimal point counts. So the number line is wound around a circle of length $1$.

fig: l5d | $\R/\Z$: the numbers $\dots,-0.7,\,0.3,\,1.3,\dots$ become one point

$\Q/\Z$ holds the rational points of this circle. It has surprising properties:
- It is infinite, but every element has a finite order: $o\left(\dfrac pq+\Z\right)=q$ for $\gcd(p,q)=1$.
- For every $n$ it has exactly one subgroup of order $n$, $\gen{\dfrac1n+\Z}$.
- It is not cyclic, because it has no element of infinite order.

exq: JAM2022MA-Q19 | the group $\Q/\Z$

ex: $\Q$ has no subgroup of finite index
Show that $(\Q,+)$ has no proper subgroup of finite index.
sol:
Let $[\Q:H]=n$. Then $\Q/H$ is a group of order $n$. So $n(x+H)=H$, that is, $nx\in H$ for all $x\in\Q$.
Take any $q\in\Q$ and put $x=\dfrac qn$. Then $q=nx\in H$.
So $H=\Q$.
end

pyq: JAM2020MA-Q30 JAM2026MA-Q09

sum:
- $N\nor G$: $gN=Ng$, or $gng^{-1}\in N$ for all $g\in G$, $n\in N$.
- Always normal: index $2$, subgroups of the centre, the only subgroup of its order.
- A normal subgroup is a union of full conjugacy classes.
- $|cl(a)|=[G:C(a)]$ and $|G|=|Z(G)|+\sum[G:C(a_i)]$
- $(aN)(bN)=abN$ and $|G/N|=\dfrac{|G|}{|N|}$
- $o(aN)$ is the smallest $k\ge1$ with $a^k\in N$.
- $G/Z(G)$ cyclic $\Rightarrow$ $G$ abelian.
- $|G|=p^2\Rightarrow G$ abelian. $|G|=p^3$ and $G$ non-abelian $\Rightarrow|Z(G)|=p$.
end

own:
L1 | Find the order of the quotient group $\Z_{60}/\gen{15}$. || $15$ || $|\gen{15}|=4$.
L1 | Find the order of $5+\gen6$ in $\Z_{18}/\gen6$. || $6$ || The smallest $k$ with $6\mid5k$.
L1 | $G$ is a non-abelian group of order $125$. Find $|Z(G)|$. || $5$ || It is a non-abelian group of order $p^3$.
L2 | Find the order of the coset of $(1,1)$ in $(\Z_4\times\Z_6)/\gen{(2,3)}$. || $12$ || $k(1,1)$ must be $(0,0)$ or $(2,3)$. Can $k$ be even and odd?
L2 | Find the order of $\dfrac{9}{24}+\Z$ in $\Q/\Z$. || $8$ || Reduce the fraction first.
L2 | How many elements of order $12$ has $\Q/\Z$? || $4$ || They are the generators of the only subgroup of order $12$.
L2 | How many normal subgroups has $S_5$? || $3$ || $A_5$ is simple.
L2 | How many elements has the conjugacy class of $(1\ 2\ 3)$ in $A_4$? || $4$ || Find the centraliser of $(1\ 2\ 3)$ in $A_4$.
L2 | $G$ is non-abelian of order $21$. Find $|Z(G)|$. || $1$ || For $|Z(G)|=3$ or $7$ the quotient $G/Z(G)$ has prime order.
L2 | Find the number of normal subgroups of $D_4$. || $6$ || All three subgroups of order $4$ are normal. Which subgroups of order $2$ are?
L2 | $N\nor G$, $[G:N]=10$ and $x\in G$ with $o(x)=21$. Is $x\in N$? || Yes || $o(xN)$ divides $21$ and $10$.
L3 | $G$ has order $30$ and a normal subgroup $N$ of order $5$. $H$ is a subgroup of order $3$. Find $|HN|$. Is $HN$ normal in $G$? || $15$; Yes || $HN$ is a subgroup because $N$ is normal. Look at its index.
L3 | How many conjugacy classes has a non-abelian group of order $27$? || $11$ || $|Z(G)|=3$. All the other classes have $3$ elements.
end

# 6 | Group Homomorphisms
> Check whether a map is a homomorphism and find its kernel.
> Use the first isomorphism theorem.
> Decide whether two groups are isomorphic.
> Count homomorphisms and automorphisms.

start: How did people multiply before the calculator?
For 300 years engineers multiplied large numbers with tables of logarithms. They looked up $\log a$ and $\log b$, added the two numbers, and looked up the result backwards: $\log(ab)=\log a+\log b$. The logarithm carries a multiplication into an addition. A map that carries one operation into another is a **homomorphism**.
end

## Homomorphisms

def: Homomorphism
A map $f:G\to G'$ between groups is a **homomorphism** when
\[ f(ab)=f(a)f(b)\quad\text{for all }a,b\in G \]
- **Isomorphism:** $f$ is also one-one and onto. Then $G$ and $G'$ are **isomorphic**, $G\cong G'$.
- **Automorphism:** an isomorphism of $G$ onto itself.
end

fig: l6a | $x\mapsto e^x$ carries sums into products: $e^{a+b}=e^ae^b$

- $\exp:(\R,+)\to(\R^+,\cdot)$. It is an isomorphism.
- $\det:GL_n(\R)\to\R^*$, because $\det(AB)=\det A\det B$.
- $\operatorname{sgn}:S_n\to\{1,-1\}$
- $\Z\to\Z_n$, $x\mapsto x$ modulo $n$
- $\C^*\to\R^+$, $z\mapsto|z|$
- $x\mapsto x^2$ on $G$ is a homomorphism exactly when $G$ is abelian.

thm: What a homomorphism keeps
Let $f:G\to G'$ be a homomorphism.
- $f(e)=e'$, $f(a^{-1})=f(a)^{-1}$ and $f(a^n)=f(a)^n$
- If $o(a)$ is finite, then $o(f(a))$ divides $o(a)$.
- The image $f(G)$ is a subgroup of $G'$.
- If $G$ is abelian or cyclic, then so is $f(G)$.
end

proof: these results
$f(e)f(e)=f(ee)=f(e)$. Cancel $f(e)$: $f(e)=e'$.
$f(a)f(a^{-1})=f(e)=e'$. So $f(a^{-1})=f(a)^{-1}$. The rule for $a^n$ follows step by step.
Let $o(a)=n$. Then $f(a)^n=f(a^n)=f(e)=e'$. So $o(f(a))\mid n$.
$f(a)f(b)^{-1}=f(ab^{-1})\in f(G)$. By the one-step test $f(G)$ is a subgroup.
$f(a)f(b)=f(ab)=f(ba)=f(b)f(a)$ for abelian $G$. If $G=\gen g$, then $f(G)=\gen{f(g)}$.
end

## The kernel

def: Kernel
$\ker f=\{a\in G:f(a)=e'\}$
end

thm: The kernel
- $\ker f$ is a normal subgroup of $G$.
- $f(a)=f(b)$ exactly when $a\ker f=b\ker f$.
- $f$ is one-one exactly when $\ker f=\{e\}$.
end

proof: the kernel
Let $a,b\in\ker f$. Then $f(ab^{-1})=f(a)f(b)^{-1}=e'$. So $\ker f$ is a subgroup.
For $g\in G$: $f(gag^{-1})=f(g)e'f(g)^{-1}=e'$. So $gag^{-1}\in\ker f$, and $\ker f$ is normal.
$f(a)=f(b)$ means $f(a^{-1}b)=e'$, that is, $a^{-1}b\in\ker f$. This is $a\ker f=b\ker f$.
So every value of $f$ is taken on one full coset of the kernel. Each value is taken only once exactly when the coset has one element.
end

fig: l6b | Every value of $f$ belongs to one coset of $K=\ker f$

Conversely, every normal subgroup $N$ is a kernel: the map $G\to G/N$, $a\mapsto aN$, has the kernel $N$.

## The first isomorphism theorem

thm: First isomorphism theorem
For every homomorphism $f:G\to G'$
\[ G/\ker f\cong f(G) \]
For finite $G$: $|G|=|\ker f|\cdot|f(G)|$. So $|f(G)|$ divides $|G|$ and $|G'|$.
end

proof: the first isomorphism theorem
fig: l6c | $f=\bar f\circ\pi$
Write $K=\ker f$ and define $\bar f(aK)=f(a)$.
$aK=bK$ exactly when $f(a)=f(b)$. Read from left to right, this says that $\bar f$ is well defined. Read from right to left, it says that $\bar f$ is one-one.
$\bar f(aK\,bK)=f(ab)=f(a)f(b)=\bar f(aK)\bar f(bK)$. So $\bar f$ is a homomorphism.
Its image is $f(G)$. So $\bar f:G/K\to f(G)$ is an isomorphism.
end

exs: CUET-PG, 5 June 2023 Shift 1
Let $f:G\to H$ be a group homomorphism from a group $G$ into a group $H$ with kernel $K$. If the orders of $G$, $H$ and $K$ are $50$, $25$ and $10$ respectively, then the order of $f(G)$ is
opt: $2$ ;; $5$ ;; $10$ ;; $25$
ans: B
sol:
$f(G)\cong G/K\Rightarrow|f(G)|=\dfrac{50}{10}=5$
Check: $5$ divides $|H|=25$.
The correct option is (B).
end

Find a homomorphism with the right kernel, and the quotient group is known:
- $x\mapsto e^{2\pi ix}$ has the kernel $\Z$: $\R/\Z\cong S^1$
- $\det$ has the kernel $SL_n(\R)$: $GL_n(\R)/SL_n(\R)\cong\R^*$
- $\operatorname{sgn}$ has the kernel $A_n$: $S_n/A_n\cong\Z_2$
- $z\mapsto|z|$ has the kernel $S^1$: $\C^*/S^1\cong\R^+$
- $z\mapsto z^n$ on $\C^*$ has the $n$-th roots of unity as kernel. So $\C^*$ is isomorphic to a proper quotient of itself.

fig: l6d | $\R\to S^1$, $x\mapsto e^{2\pi ix}$: the line is wound around the circle

thm: Two more isomorphism theorems
- **Second:** $H\le G$, $N\nor G\Rightarrow HN/N\cong H/(H\cap N)$
- **Third:** $K\le N$ with $K,N\nor G\Rightarrow(G/K)/(N/K)\cong G/N$
end

proof: with the first theorem
The map $H\to HN/N$, $h\mapsto hN$, is a homomorphism. It is onto, because $hnN=hN$.
Its kernel is $\{h\in H:h\in N\}=H\cap N$. The first theorem gives the second one.
The map $G/K\to G/N$, $gK\mapsto gN$, is well defined because $K\le N$. It is onto.
Its kernel is $N/K$. The first theorem gives the third one.
end

## Isomorphic or not?

Isomorphic groups differ only in the names of the elements. So every property that can be said with the operation alone is the same in both groups.

trick: Show that two groups are not isomorphic
Compare, in this order:
- the number of elements
- abelian or not, cyclic or not
- the number of elements of order $2,3,4,\dots$
- the number of elements in the centre
- solutions of equations such as $x+x=a$ or $x^2=a$
end

ex: Four pairs of infinite groups
Show that no two groups of these pairs are isomorphic: (i) $\Z$ and $\Q$; (ii) $\Q$ and $\R$; (iii) $\R^*$ and $\C^*$; (iv) $(\Q,+)$ and $(\Q^+,\cdot)$.
sol:
(i) $\Z$ is cyclic, $\Q$ is not.
(ii) $\Q$ is countable, $\R$ is not. So there is not even a one-one map onto.
(iii) $i\in\C^*$ has order $4$. In $\R^*$ only $1$ and $-1$ have finite order.
(iv) In $(\Q,+)$ the equation $x+x=a$ has a solution for every $a$. In $(\Q^+,\cdot)$ it becomes $x^2=a$, and $x^2=2$ has no rational solution.
end

thm: Cayley's theorem
Every group $G$ is isomorphic to a group of permutations of its own elements. So a group of order $n$ is isomorphic to a subgroup of $S_n$.
end

proof: Cayley's theorem
For $g\in G$ let $L_g(x)=gx$. By cancellation $L_g$ is one-one, and $L_g(g^{-1}y)=y$ shows that it is onto. So $L_g$ is a permutation of $G$.
$L_gL_h(x)=g(hx)=(gh)x=L_{gh}(x)$. So $g\mapsto L_g$ is a homomorphism.
$L_g=L_h$ gives $g=L_g(e)=L_h(e)=h$. So the map is one-one.
end

thm: Finite abelian groups
Every finite abelian group is isomorphic to a product of cyclic groups of prime power order, and these factors are unique apart from their order.
end

This is used without proof. To count the abelian groups of order $n=p^aq^b\cdots$, multiply the numbers of partitions of the exponents $a,b,\dots$ The numbers of partitions of $1,2,3,4,5$ are $1,2,3,5,7$.

ex: Abelian groups of order 72
How many abelian groups of order $72$ are there up to isomorphism? Which of them have an element of order $36$?
sol:
$72=2^3\cdot3^2$. The exponent $3$ has $3$ partitions, $2$ has $2$ partitions: $3\cdot2=6$ groups.
An element of order $36=4\cdot9$ needs a factor $\Z_9$ and a factor $\Z_4$ or $\Z_8$.
These are $\Z_8\times\Z_9$ and $\Z_4\times\Z_2\times\Z_9$, two groups.
end

## Counting homomorphisms

thm: Homomorphisms from a cyclic group
Let $G=\gen a$ have order $m$. A homomorphism $f:G\to G'$ is fixed by $x=f(a)$, and $x$ can be any element with $x^m=e'$. So
- the number of homomorphisms $\Z_m\to G'$ is the number of $x\in G'$ with $x^m=e'$
- $\Z_m\to\Z_n$: there are $\gcd(m,n)$ homomorphisms
- $\Z_m\to\Z_n$ **onto**: $\varphi(n)$ if $n\mid m$, otherwise $0$
- $\Z\to G'$: every $x\in G'$ is allowed, so there are $|G'|$ homomorphisms
end

proof: one image decides everything
$f(a^k)=f(a)^k=x^k$. So $x$ fixes $f$. Also $x^m=f(a^m)=f(e)=e'$.
Conversely, let $x^m=e'$ and define $f(a^k)=x^k$. If $a^k=a^l$, then $m\mid k-l$ and $x^k=x^l$. So $f$ is well defined, and $x^kx^l=x^{k+l}$ makes it a homomorphism.
In $\Z_n$ the equation $mx=0$ has $\gcd(m,n)$ solutions.
$f$ is onto exactly when $x$ is a generator of $\Z_n$. There are $\varphi(n)$ generators, and $o(x)=n$ must divide $m$.
end

fig: l6e | $\Z_4\to\Z_6$: $f(1)=3$ is allowed, $f(1)=2$ is not

exq: JAM2021MA-Q47 | from $\Z_4$ to $S_3$

exq: JAM2023MA-Q27 | from $\Z_2$ to $S_5$

trick: From a non-abelian group
Look at the possible kernels. They are normal subgroups, and $G/\ker f$ must be isomorphic to a subgroup of $G'$. For $S_n$ with $n\ge5$ the kernel is $\{e\}$, $A_n$ or $S_n$.
If $G'$ is abelian, then $\ker f$ must contain all elements $aba^{-1}b^{-1}$.
end

exq: JAM2025MA-Q60 | from $S_4$ onto $\Z_6$

## Automorphisms

All automorphisms of $G$ form a group $\Aut(G)$ with the composition of maps. For $g\in G$ the map $x\mapsto gxg^{-1}$ is an **inner** automorphism.

thm: The automorphisms you must know
- $\Aut(\Z_n)\cong U(n)$, so $|\Aut(\Z_n)|=\varphi(n)$
- $\Aut(\Z)\cong\Z_2$
- $\Aut(V_4)\cong S_3$
- The inner automorphisms form a group $\operatorname{Inn}(G)\cong G/Z(G)$.
end

proof: $\Aut(\Z_n)$ and $\operatorname{Inn}(G)$
An automorphism of $\Z_n$ carries the generator $1$ to a generator $k$, and $f(x)=kx$. So $\gcd(k,n)=1$, and every such $k$ works.
First $x\mapsto lx$ and then $x\mapsto kx$ gives $x\mapsto klx$. So the composition is the multiplication in $U(n)$.
Let $\phi_g(x)=gxg^{-1}$. Then $\phi_g\phi_h=\phi_{gh}$. So $g\mapsto\phi_g$ is a homomorphism of $G$ onto $\operatorname{Inn}(G)$.
Its kernel holds the $g$ with $gxg^{-1}=x$ for all $x$. This is $Z(G)$. Now use the first isomorphism theorem.
end

ex: Automorphisms of two groups
Find $|\Aut(\Z_{20})|$ and the number of inner automorphisms of $D_4$.
sol:
$|\Aut(\Z_{20})|=\varphi(20)=20\cdot\dfrac12\cdot\dfrac45=8$
$|Z(D_4)|=2\Rightarrow|\operatorname{Inn}(D_4)|=\dfrac82=4$
end

pyq: JAM2024MA-Q06 JAM2023MA-Q46 JAM2021MA-Q28 JAM2026MA-Q26

sum:
- $f(ab)=f(a)f(b)$. Then $f(e)=e'$ and $o(f(a))\mid o(a)$.
- $\ker f\nor G$, and $f$ is one-one $\Leftrightarrow\ker f=\{e\}$.
- $G/\ker f\cong f(G)$ and $|G|=|\ker f|\,|f(G)|$
- Not isomorphic: compare the numbers of elements of each order.
- $\R/\Z\cong S^1$, $GL_n/SL_n\cong\R^*$, $S_n/A_n\cong\Z_2$
- Homomorphisms $\Z_m\to G'$: as many as solutions of $x^m=e'$. $\Z_m\to\Z_n$: $\gcd(m,n)$.
- $\Aut(\Z_n)\cong U(n)$ and $\operatorname{Inn}(G)\cong G/Z(G)$
end

dppx: JAM2022MA-Q24 JAM2026MA-Q47 NET20260717S2-088

past:
L1 | 30 June 2023 Shift 3 | Let $f:\Z\to\Z_2$ be the homomorphism of groups defined by $f(a)=0$ if $a$ is even and $f(a)=1$ if $a$ is odd. Then $\ker f$ is || the set of all odd integers ;; the set of all even integers ;; the set of all natural numbers ;; the set of all real numbers || B || Which integers are mapped to the identity $0$?
end

own:
L1 | Find the number of homomorphisms from $\Z_{12}$ to $\Z_{30}$. || $6$ || $\gcd(m,n)$.
L1 | Find the number of onto homomorphisms from $\Z_{24}$ to $\Z_8$. || $4$ || $\varphi(8)$, because $8\mid24$.
L2 | How many abelian groups of order $360$ are there up to isomorphism? || $6$ || $360=2^3\cdot3^2\cdot5$.
L2 | Find $|\Aut(\Z_{24})|$. || $8$ || $\varphi(24)$.
end
