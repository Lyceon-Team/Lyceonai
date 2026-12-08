BEGIN;

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that the logo is in the shape of a trapezoid that consists of three congruent equilateral triangles, and that the perimeter of the trapezoid is 20 centimeters (cm). Since the perimeter of the trapezoid is the sum of the lengths of 5 of the sides of the triangles, the length of each side of an equilateral triangle is $\frac{20}{5}=4$ cm. Dividing up one equilateral triangle into two right triangles yields a pair of congruent $30^\circ$-$60^\circ$-$90^\circ$ triangles. The shorter leg of each right triangle is half the length of the side of an equilateral triangle, or 2 cm. Using the Pythagorean Theorem, $a^2+b^2=c^2$, the height of the equilateral triangle can be found. Substituting $a=2$ and $c=4$ and solving for $b$ yields $\sqrt{4^2-2^2}=\sqrt{12}=2\sqrt{3}$ cm. The area of one equilateral triangle is $\frac{1}{2}bh$, where $b=2$ and $h=2\sqrt{3}$. Therefore, the area of one equilateral triangle is $\frac{1}{2}(4)(2\sqrt{3})=4\sqrt{3}$ cm$^2$. The shaded area consists of two such triangles, so its area is $(2)(4)\sqrt{3}=8\sqrt{3}$ cm$^2$.

Alternate approach: The area of a trapezoid can be found by evaluating the expression $\frac{1}{2}(b_1+b_2)h$, where $b_1$ is the length of one base, $b_2$ is the length of the other base, and $h$ is the height of the trapezoid. Substituting $b_1=8$, $b_2=4$, and $h=2\sqrt{3}$ yields the$EXPL$ WHERE id = '4c95c7d4' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{16}{23}$. In a right triangle, the sine of an acute angle is defined as the ratio of the length of the side opposite the angle to the length of the hypotenuse. In the triangle shown, the length of the side opposite the angle with measure $x°$ is $16$ units and the length of the hypotenuse is $23$ units. Therefore, the value of $\sin x°$ is $\frac{16}{23}$. Note that 16/23, .6956, .6957, 0.695, and 0.696 are examples of ways to enter a correct answer.$EXPL$ WHERE id = '1429dcdf' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. In the triangle shown, the measure of angle $B$ is $30°$ and angle $C$ is a right angle, which means that it has a measure of $90°$. Since the sum of the angles in a triangle is equal to $180°$, the measure of angle $A$ is equal to $180° - (30 + 90)°$, or $60°$. In a right triangle whose acute angles have measures $30°$ and $60°$, the lengths of the legs can be represented by the expressions $x$, $x\sqrt{3}$, and $2x$, where $x$ is the length of the leg opposite the angle with measure $30°$, $x\sqrt{3}$ is the length of the leg opposite the angle with measure $60°$, and $2x$ is the length of the hypotenuse. In the triangle shown, the hypotenuse has a length of $54$. It follows that $2x = 54$, or $x = 27$. Therefore, the length of the leg opposite angle $B$ is $27$ and the length of the leg opposite angle $A$ is $27\sqrt{3}$. The tangent of an acute angle in a right triangle is defined as the ratio of the length of the leg opposite the angle to the length of the leg adjacent to the angle. The length of the leg opposite angle $A$ is $27\sqrt{3}$ and the length of the leg adjacent to angle $A$ is $27$. Therefore, the value of $\tan A$ is $\frac{27\sqrt{3}}{27}$, or $\sqrt{3}$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect. This is the value of $\frac{1}{\tan A}$, not the value of $\tan A$.

Choice D is incorrect. This is the length of the leg opposite angle $A$, not the value of $\tan A$.$EXPL$ WHERE id = '52f7b898' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The perimeter of a triangle is the sum of the lengths of its sides. Since the given triangle is an isosceles right triangle, the length of each leg is the same and the length of the hypotenuse is equal to $\sqrt{2}$ times the length of a leg. Let $x$ represent the length, in inches, of a leg of this isosceles right triangle. Therefore, the perimeter, in inches, of the triangle is $x + x + x\sqrt{2}$, or $2x + x\sqrt{2}$, which is equivalent to $x\left(2 + \sqrt{2}\right)$. It's given that the perimeter of this triangle is $18 + 18\sqrt{2}$ inches. Thus, $x\left(2 + \sqrt{2}\right) = 18 + 18\sqrt{2}$. Dividing both sides of this equation by $2 + \sqrt{2}$ yields $x = \frac{18 + 18\sqrt{2}}{2 + \sqrt{2}}$. Multiplying the right-hand side of this equation by $\frac{2 - \sqrt{2}}{2 - \sqrt{2}}$ yields $x = \frac{36 + 36\sqrt{2} - 18\sqrt{2} - 36}{2}$, or $x = 9\sqrt{2}$. It follows that the length, in inches, of a leg of this isosceles right triangle is $9\sqrt{2}$. Therefore, the length, in inches, of the hypotenuse of this isosceles right triangle is $\left(9\sqrt{2}\right)\left(\sqrt{2}\right)$, or $18$.

Choice A is incorrect. If this were the length of the hypotenuse, the perimeter would be $9 + 9\sqrt{2}$ inches.

Choice B is incorrect. This is the length, in inches, of a leg of this triangle, not the hypotenuse.

Choice D is incorrect. If this were the length of the hypotenuse, the perimeter would be $36 + 18\sqrt{2}$ inches.$EXPL$ WHERE id = '58c26db8' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $24$. The sine of an acute angle in a right triangle is equal to the ratio of the length of the side opposite the angle to the length of the hypotenuse. In the triangle shown, the sine of angle B, or $\sin(B)$, is equal to the ratio of the length of side $\overline{AC}$ to the length of side $\overline{AB}$. It's given that the length of side $\overline{AB}$ is $26$ and that $\sin(B) = \frac{5}{13}$. Therefore, $\frac{5}{13} = \frac{AB}{26}$. Multiplying both sides of this equation by $26$ yields $AC = 10$.

By the Pythagorean Theorem, the relationship between the lengths of the sides of triangle ABC is as follows: $26^2 = 10^2 + BC^2$, or $676 = 100 + BC^2$. Subtracting $100$ from both sides of $676 = 100 + BC^2$ yields $576 = BC^2$. Taking the square root of both sides of $576 = BC^2$ yields $24 = BC$.$EXPL$ WHERE id = 'bd87bc09' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $338$. The tangent of an acute angle in a right triangle is the ratio of the length of the leg opposite the angle to the length of the leg adjacent to the angle. In triangle $XYZ$, it's given that angle $Y$ is a right angle. Thus, $\overline{XY}$ is the leg opposite of angle $Z$ and $\overline{YZ}$ is the leg adjacent to angle $Z$. It follows that $\tan Z = \frac{XY}{YZ}$. It's also given that the measure of angle $Z$ is $33°$ and the length of $\overline{YZ}$ is $26$ units. Substituting $33°$ for $Z$ and $26$ for $YZ$ in the equation $\tan Z = \frac{XY}{YZ}$ yields $\tan 33° = \frac{XY}{26}$. Multiplying each side of this equation by $26$ yields $26 \tan 33° = XY$. Therefore, the length of $\overline{XY}$ is $26 \tan 33°$. The area of a triangle is half the product of the lengths of its legs. Since the length of $\overline{YZ}$ is $26$ and the length of $\overline{XY}$ is $26 \tan 33°$, it follows that the area of triangle $XYZ$ is $\frac{1}{2}(26)(26 \tan 33°)$ square units, or $338 \tan 33°$ square units. It's given that the area, in square units, of triangle $XYZ$ can be represented by the expression $k \tan 33°$, where $k$ is a constant. Therefore, $338$ is the value of $k$.$EXPL$ WHERE id = '85f1892d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that angle $Z$ in triangle $XYZ$ is a right angle. Thus, side $YZ$ is the leg opposite angle $X$ and side $XZ$ is the leg adjacent to angle $X$. The tangent of an acute angle in a right triangle is the ratio of the length of the leg opposite the angle to the length of the leg adjacent to the angle. It follows that $\tan X = \frac{YZ}{XZ}$. It's given that $\tan X = \frac{12}{35}$ and the length of side $YZ$ is $24$ units. Substituting $\frac{12}{35}$ for $\tan X$ and $24$ for $YZ$ in the equation $\tan X = \frac{YZ}{XZ}$ yields $\frac{12}{35} = \frac{24}{XZ}$. Multiplying both sides of this equation by $35(XZ)$ yields $12(XZ) = 24(35)$, or $12(XZ) = 840$. Dividing both sides of this equation by $12$ yields $XZ = 70$. The length $XY$ can be calculated using the Pythagorean theorem which states that if a right triangle has legs with lengths $a$ and $b$ and a hypotenuse with length $c$, then $a^2 + b^2 = c^2$. Substituting $70$ for $a$ and $24$ for $b$ in this equation yields $70^2 + 24^2 = c^2$, or $5{,}476 = c^2$. Taking the square root of both sides of this equation yields $\pm 74 = c$. Since the length of the hypotenuse must be positive, $74 = c$. Therefore, the length of $XY$ is $74$ units. The perimeter of a triangle is the sum of the lengths of all sides. Thus, $(74 + 70 + 24)$ units, or $168$ units, is the perimeter of triangle $XYZ$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect. This would be the perimeter, in units, for a right triangle where the length of side $YZ$ is $12$ units, not $24$ units.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'a4c0547f' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $20$. Adding the first equation to the second equation in the given system yields $5y-5y=10x+5x+11-21$, or $0=15x-10$. Adding $10$ to both sides of this equation yields $10=15x$. Multiplying both sides of this equation by $2$ yields $20=30x$. Therefore, the value of $30x$ is $20$.$EXPL$ WHERE id = '73b3b7d8' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. A solution to a system of equations must satisfy each equation in the system. It follows that if an ordered pair $(x, y)$ is a solution to the system, the point $(x, y)$ lies on the graph in the $xy$-plane of each equation in the system. The only point that lies on each graph of the system of two linear equations shown is their intersection point $(8, 2)$. It follows that if a new graph of three linear equations is created using the system of equations shown and the graph of $x+4y=-16$, this system has either zero solutions or one solution, the point $(8, 2)$. Substituting $8$ for $x$ and $2$ for $y$ in the equation $x+4y=-16$ yields $8+4(2)=-16$, or $16=-16$. Since this equation is not true, the point $(8, 2)$ does not lie on the graph of $x+4y=-16$. Therefore, $(8, 2)$ is not a solution to the system of three equations. It follows that there are zero solutions to this system.
Choice B is incorrect and may result from conceptual or calculation errors.
Choice C is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '27f5fff3' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. A system of two linear equations in two variables, $x$ and $y$, has no solution if the lines represented by the equations in the $xy$-plane are parallel and distinct. Lines represented by equations in standard form, $Ax+By=C$ and $Dx+Ey=F$, are parallel if the coefficients for $x$ and $y$ in one equation are proportional to the corresponding coefficients in the other equation, meaning $\frac{D}{A}=\frac{E}{B}$; and the lines are distinct if the constants are not proportional, meaning $\frac{F}{C}$ is not equal to $\frac{D}{A}$ or $\frac{E}{B}$. The given equation, $y=6x+18$, can be written in standard form by subtracting $6x$ from both sides of the equation to yield $-6x+y=18$. Therefore, the given equation can be written in the form $Ax+By=C$, where $A=-6$, $B=1$, and $C=18$. The equation in choice B, $-6x+y=22$, is written in the form $Dx+Ey=F$, where $D=-6$, $E=1$, and $F=22$. Therefore, $\frac{D}{A}=\frac{-6}{-6}$, which can be rewritten as $\frac{D}{A}=1$; $\frac{E}{B}=\frac{1}{1}$, which can be rewritten as $\frac{E}{B}=1$; and $\frac{F}{C}=\frac{22}{18}$, which can be rewritten as $\frac{F}{C}=\frac{11}{9}$. Since $\frac{D}{A}=1$, $\frac{E}{B}=1$, and $\frac{F}{C}$ is not equal to $1$, it follows that the given equation and the equation $-6x+y=22$ are parallel and distinct. Therefore, a system of two linear equations consisting of the given equation and the equation $-6x+y=22$ has no solution. Thus, the equation in choice B could be the second equation in the system.
Choice A is incorrect. The equation $-6x+y=18$ and the given equation represent the same line in the $xy$-plane. Therefore, a system of these linear equations would have infinitely many solutions, rather than no solution.
Choice C is incorrect. The equation $-12x+y=36$ and the given equation represent lines in the $xy$-plane that are distinct and not parallel. Therefore, a system of these linear equations would have exactly one solution, rather than no solution.
Choice D is incorrect. The equation $-12x+y=18$ and the given equation represent lines in the $xy$-plane that are distinct and not parallel. Therefore, a system of these linear equations would have exactly one solution, rather than no solution.$EXPL$ WHERE id = '5e08a055' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The two given equations are equivalent because the second equation can be obtained from the first equation by multiplying each side of the equation by $5$. Thus, the graphs of the equations are coincident, so if a point lies on the graph of one of the equations, it also lies on the graph of the other equation. A point $(x, y)$ lies on the graph of an equation in the $xy$-plane if and only if this point represents a solution to the equation. It is sufficient, therefore, to find the point that represents a solution to the first given equation. Substituting the $x$- and $y$-coordinates of choice B, $-\frac{3r}{2}+\frac{7}{2}$ and $r$, for $x$ and $y$, respectively, in the first equation yields $2\left(-\frac{3r}{2}+\frac{7}{2}\right)+3r=7$, which is equivalent to $-3r+7+3r=7$, or $7=7$. Therefore, the point $\left(-\frac{3r}{2}+\frac{7}{2}, r\right)$ represents a solution to the first equation and thus lies on the graph of each equation in the $xy$-plane for the given system.
Choice A is incorrect and may result from conceptual or calculation errors.
Choice C is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '75012ee7' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $1{,}677$. Adding the first equation to the second equation in the given system yields $(x-2)+(x-2)+(-4)(y+7)+4(y+7)=117+442$, or $2(x-2)=559$. Multiplying both sides of this equation by $3$ yields $6(x-2)=1{,}677$. Therefore, the value of $6(x-2)$ is $1{,}677$.$EXPL$ WHERE id = '3a84f885' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. A system of two linear equations written in standard form has no solution when the equations are distinct and the ratio of the x-coefficient to the y-coefficient for one equation is equivalent to the ratio of the x-coefficient to the y-coefficient for the other equation. This ratio for the given equation is 2 to 6, or 1 to 3. Only choice B is an equation that isn't equivalent to the given equation and whose ratio of the x-coefficient to the y-coefficient is 1 to 3.
Choice A is incorrect. Multiplying each of the terms in this equation by 2 yields an equation that is equivalent to the given equation. This system would have infinitely many solutions. Choices C and D are incorrect. The ratio of the x-coefficient to the y-coefficient in $6x-2y=0$ (choice C) is $-6$ to 2, or $-3$ to 1. This ratio in $6x+2y=10$ (choice D) is 6 to 2, or 3 to 1. Since neither of these ratios is equivalent to that for the given equation, these systems would have exactly one solution.$EXPL$ WHERE id = '567ac7ab' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $25$. It's given that a piece of wire has a length of $32$ inches and is cut into two parts. It's also given that one part has a length of $x$ inches and the other part has a length of $y$ inches. It follows that the equation $x+y=32$ represents this situation. It's also given that the value of $x$ is $4$ more than $3$ times the value of $y$, or $x=3y+4$. Substituting $3y+4$ for $x$ in the equation $x+y=32$ yields $3y+4+y=32$. Combining like terms on the left-hand side of this equation yields $4y+4=32$. Subtracting $4$ from both sides of this equation yields $4y=28$. Dividing both sides of this equation by $4$ yields $y=7$. Substituting $7$ for $y$ in the equation $x=3y+4$ yields $x=3(7)+4$, or $x=25$. Therefore, the value of $x$ is $25$.$EXPL$ WHERE id = 'a71b1bc1' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. A system of two linear equations in two variables, $x$ and $y$, has no solution if the lines represented by the equations in the $xy$-plane are distinct and parallel. The graphs of two lines in the $xy$-plane represented by equations in the form $Ax+By=C$, where $A$, $B$, and $C$ are constants, are parallel if the coefficients for $x$ and $y$ in one equation are proportional to the corresponding coefficients in the other equation. The first equation in the given system can be written in the form $Ax+By=C$ by subtracting $9y$ from both sides of the equation to yield $4x-18y=5$. The second equation in the given system can be written in the form $Ax+By=C$ by subtracting $4x$ from both sides of the equation to yield $-4x+hy=2$. The coefficient of $x$ in this second equation, $-4$, is $-1$ times the coefficient of $x$ in the first equation, $4$. For the lines to be parallel, the coefficient of $y$ in the second equation, $h$, must also be $-1$ times the coefficient of $y$ in the first equation, $-18$. Thus, $h=-1(-18)$, or $h=18$. Therefore, if the given system has no solution, the value of $h$ is $18$.
Choice A is incorrect. If the value of $h$ is $-9$, then the given system would have one solution, rather than no solution.
Choice B is incorrect. If the value of $h$ is $0$, then the given system would have one solution, rather than no solution.
Choice C is incorrect. If the value of $h$ is $9$, then the given system would have one solution, rather than no solution.$EXPL$ WHERE id = '14360f84' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{7}{2}$. A system of two linear equations in two variables, $x$ and $y$, has no solution if the lines represented by the equations in the $xy$-plane are distinct and parallel. Two lines represented by equations in standard form $Ax+By=C$, where $A$, $B$, and $C$ are constants, are parallel if the coefficients for $x$ and $y$ in one equation are proportional to the corresponding coefficients in the other equation. The first equation in the given system, $\frac{7}{8}y-\frac{5}{8}x=\frac{4}{7}-\frac{7}{8}y$, can be written in standard form by adding $\frac{7}{8}y$ to both sides of the equation, which yields $\frac{14}{8}y-\frac{5}{8}x=\frac{4}{7}$, or $-\frac{5}{8}x+\frac{14}{8}y=\frac{4}{7}$. Multiplying each term in this equation by $-8$ yields $5x-14y=-\frac{32}{7}$. The second equation in the given system, $\frac{5}{4}x+\frac{7}{4}=py+\frac{15}{4}$, can be written in standard form by subtracting $\frac{7}{4}$ and $py$ from both sides of the equation, which yields $\frac{5}{4}x-py=\frac{8}{4}$. Multiplying each term in this equation by $4$ yields $5x-4py=8$. The coefficient of $x$ in the first equation, $5x-14y=-\frac{32}{7}$, is equal to the coefficient of $x$ in the second equation, $5x-4py=8$. For the lines to be parallel, and for the coefficients for $x$ and $y$ in one equation to be proportional to the corresponding coefficients in the other equation, the coefficient of $y$ in the second equation must also be equal to the coefficient of $y$ in the first equation. Therefore, $-14=-4p$. Dividing both sides of this equation by $-4$ yields $\frac{-14}{-4}=p$, or $p=\frac{7}{2}$. Therefore, if the given system of equations has no solution, the value of $p$ is $\frac{7}{2}$. Note that 7/2 and 3.5 are examples of ways to enter a correct answer.$EXPL$ WHERE id = '59352689' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $11$. It's given that the graphs of the equations in the given system intersect at the point $(q, 19)$, where $q$ is a constant. Therefore, the coordinates of this point must satisfy both equations. Substituting the point $(q, 19)$ into the first equation, $-x-wy=-337$, yields $-q-w(19)=-337$. Adding $19w$ to both sides of this equation yields $-q=-337+19w$, which is equivalent to $q=337-19w$. Substituting the point $(q, 19)$ into the second equation yields $2q-w(19)=47$. Substituting $337-19w$ in place of $q$ in the equation $2q-w(19)=47$ yields $2(337-19w)-19w=47$. Applying the distributive property to the left-hand side of this equation yields $674-38w-19w=47$. Combining like terms on the left-hand side of this equation yields $674-57w=47$. Subtracting $674$ from both sides of this equation yields $-57w=-627$. Dividing both sides of this equation by $-57$ yields $w=11$.$EXPL$ WHERE id = 'fb5e7f59' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that store A sells raspberries for \$5.50 per pint and blackberries for \$3.00 per pint, and a certain purchase of raspberries and blackberries at store A would cost \$37.00. It's also given that store B sells raspberries for \$6.50 per pint and blackberries for \$8.00 per pint, and this purchase of raspberries and blackberries at store B would cost \$66.00. Let $r$ represent the number of pints of raspberries and $b$ represent the number of pints of blackberries in this purchase. The equation $5.50r+3.00b=37.00$ represents this purchase of raspberries and blackberries from store A and the equation $6.50r+8.00b=66.00$ represents this purchase of raspberries and blackberries from store B. Solving the system of equations by elimination gives the value of $r$ and the value of $b$ that make the system of equations true. Multiplying both sides of the equation for store A by $6.5$ yields $(5.50r)(6.5)+(3.00b)(6.5)=(37.00)(6.5)$, or $35.75r+19.5b=240.5$. Multiplying both sides of the equation for store B by $5.5$ yields $(6.50r)(5.5)+(8.00b)(5.5)=(66.00)(5.5)$, or $35.75r+44b=363$. Subtracting both sides of the equation for store A, $35.75r+19.5b=240.5$, from the corresponding sides of the equation for store B, $35.75r+44b=363$, yields $(35.75r-35.75r)+(44b-19.5b)=(363-240.5)$, or $24.5b=122.5$. Dividing both sides of this equation by $24.5$ yields $b=5$. Thus, $5$ pints of blackberries are in this purchase.

Choices A and B are incorrect and may result from conceptual or calculation errors. Choice D is incorrect. This is the number of pints of raspberries, not blackberries, in the purchase.$EXPL$ WHERE id = '1e11190a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. A system of linear equations can be solved by the elimination method. Multiplying the equation $-2x+3y=9$ by $2$ yields $-4x+6y=18$. Adding this equation to the equation $4x-6y=18$ yields $0=36$, which has no solution. It follows that the system of linear equations consisting of $-2x+3y=9$ and $4x-6y=18$ has no solution.
Choice A is incorrect. This system of linear equations has infinitely many solutions, rather than no solution.
Choice B is incorrect. This system of linear equations has one solution, rather than no solution.
Choice C is incorrect. This system of linear equations has infinitely many solutions, rather than no solution.$EXPL$ WHERE id = '1e0a46e4' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. Dividing both sides of the second equation in the given system by $3$ yields $8x+7y=9$, which is the first equation in the given system. Therefore, the first and second equations represent the same line in the $xy$-plane. If the $x$- and $y$-coordinates of a point satisfy an equation, the point lies on the graph of the equation in the $xy$-plane. Choice A is a point with $x$-coordinate $r$ and $y$-coordinate $-\frac{8r}{7}+\frac{9}{7}$. Substituting $r$ for $x$ and $-\frac{8r}{7}+\frac{9}{7}$ for $y$ in the equation $8x+7y=9$ yields $8r+7\left(-\frac{8}{7}r+\frac{9}{7}\right)=9$. Applying the distributive property to the left-hand side of this equation yields $8r-8r+9=9$. Combining like terms on the left-hand side of this equation yields $9=9$, so the coordinates of the point $\left(r, -\frac{8}{7}r+\frac{9}{7}\right)$ satisfy both equations in the given system. Therefore, for each real number $r$, the point $\left(r, -\frac{8}{7}r+\frac{9}{7}\right)$ lies on the graph of each equation in the $xy$-plane for the given system.
Choice B is incorrect and may result from conceptual or calculation errors.
Choice C is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'f03465dc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. A system of two linear equations has no solution when the graphs of the equations have the same slope and different y-coordinates of the y-intercepts. Each of the given equations is written in the slope-intercept form of a linear equation, $y=mx+b$, where m is the slope and b is the y-coordinate of the y-intercept of the graph of the equation. For these two linear equations, the y-coordinates of the y-intercepts are different: $1$ and $-8$. Thus, if the system of equations has no solution, the slopes of the two linear equations must be the same. The slope of the first linear equation is $2$. Therefore, for the system of equations to have no solution, the value of $a$ must be $2$.
Choices A, B, and C are incorrect and may result from conceptual and computational errors.$EXPL$ WHERE id = 'e2e3942f' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Multiplying the second equation in the given system by $2$ yields $\frac{10}{2}x+12y=46$. Adding this equation to the first equation in the system yields $\left(\frac{7}{2}x+6y\right)+\left(\frac{10}{2}x+12y\right)=25+46$, which is equivalent to $\left(\frac{7}{2}x+\frac{10}{2}x\right)+(6y+12y)=25+46$, or $\frac{17}{2}x+18y=71$. Therefore, the value of $\frac{17}{2}x+18y$ is $71$.
Choice A is incorrect. This is the value of $x$, not the value of $\frac{17}{2}x+18y$.
Choice B is incorrect. This is the value of $y$, not the value of $\frac{17}{2}x+18y$.
Choice C is incorrect. This is the value of $\left(\frac{7}{2}x+6y\right)+\left(\frac{5}{2}x+6y\right)$, or $6x+12y$, not the value of $\frac{17}{2}x+18y$.$EXPL$ WHERE id = '570b5a5d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{1}{2}$. A system of two linear equations has no solution when the graphs of the equations have the same slope and different y-intercepts. Each of the given linear equations is written in the slope-intercept form $y=mx+b$, where m is the slope and b is the y-coordinate of the y-intercept of the graph of the equation. For these two linear equations, the y-intercepts are $(0,8)$ and $(0,10)$. Thus, if the system of equations has no solution, the slopes of the graphs of the two linear equations must be the same. The slope of the graph of the first linear equation is $\frac{1}{2}$. Therefore, for the system of equations to have no solution, the value of $c$ must be $\frac{1}{2}$. Note that 1/2 and .5 are examples of ways to enter a correct answer.$EXPL$ WHERE id = '466b87e3' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{9}{5}$. Multiplying the first equation in the given system by $2$ yields $10x+28y=90$. Subtracting the second equation in the given system, $10x+7y=27$, from $10x+28y=90$ yields $(10x+28y)-(10x+7y)=90-27$, which is equivalent to $10x+28y-10x-7y=63$, or $21y=63$. Dividing both sides of this equation by $21$ yields $y=3$. The value of $x$ can be found by substituting $3$ for $y$ in either of the two given equations. Substituting $3$ for $y$ in the equation $10x+7y=27$ yields $10x+7(3)=27$, or $10x+21=27$. Subtracting $21$ from both sides of this equation yields $10x=6$. Dividing both sides of this equation by $10$ yields $x=\frac{6}{10}$, or $x=\frac{3}{5}$. Therefore, the value of $xy$ is $\left(\frac{3}{5}\right)(3)$, or $\frac{9}{5}$. Note that 9/5 and 1.8 are examples of ways to enter a correct answer.$EXPL$ WHERE id = 'f718c9cf' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $10$. Solving by substitution, the given system of equations, where $p$ is a constant, can be written so that the left-hand side of each equation is equal to $7r$. Subtracting $6$ from each side of the first equation in the given system, $6+7r=pw$, yields $7r=pw-6$. Adding $5w$ to each side of the second equation in the given system, $7r-5w=5w+11$, yields $7r=10w+11$. Since the left-hand side of each equation is equal to $7r$, setting the right-hand side of the equations equal to each other yields $pw-6=10w+11$. A linear equation in one variable, $w$, has no solution if and only if the equation is false; that is, when there's no value of $w$ that produces a true statement. For the equation $pw-6=10w+11$, there's no value of $w$ that produces a true statement when $pw=10w$. Therefore, for the equation $pw-6=10w+11$, there's no value of $w$ that produces a true statement when the value of $p$ is $10$. It follows that in the given system of equations, the system has no solution when the value of $p$ is $10$.$EXPL$ WHERE id = '36fd6752' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $180$. Let $a$ be the number of adult tickets sold and $c$ be the number of child tickets sold. Since the theater sold a total of $30$ tickets, $a+c=30$. The price per adult ticket is \$12, and the price per child ticket is \$8. Since the theater received a total of \$300 for the $30$ tickets sold, it follows that $12a+8c=300$. To eliminate $c$, the first equation can be multiplied by $8$ and then subtracted from the second equation:
$12a+8c=300$
$-8a-8c=-240$
$4a+0c=60$

Because the question asks for the amount spent on adult tickets, which is $12a$ dollars, the resulting equation can be multiplied by $3$ to give $3(4a)=3(60)=180$. Therefore, \$180 was spent on adult tickets.

Alternate approach: If all the 30 tickets sold were child tickets, their total price would be 30(\$8) = \$240. Since the actual total price of the 30 tickets was \$300, the extra \$60 indicates that a certain number of adult tickets, $a$, were sold. Since the price of each adult ticket is \$4 more than each child ticket, $4a=60$, and it follows that $12a=180$.$EXPL$ WHERE id = 'd7bf55e1' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $80$. Subtracting the second equation in the given system from the first equation yields $(24x+y)-(6x+y)=48-72$, which is equivalent to $24x-6x+y-y=-24$, or $18x=-24$. Dividing each side of this equation by $3$ yields $6x=-8$. Substituting $-8$ for $6x$ in the second equation yields $-8+y=72$. Adding $8$ to both sides of this equation yields $y=80$.

Alternate approach: Multiplying each side of the second equation in the given system by $4$ yields $24x+4y=288$. Subtracting the first equation in the given system from this equation yields $(24x+4y)-(24x+y)=288-48$, which is equivalent to $24x-24x+4y-y=240$, or $3y=240$. Dividing each side of this equation by $3$ yields $y=80$.$EXPL$ WHERE id = 'adb0c96c' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $-34$. A system of two linear equations in two variables, $x$ and $y$, has no solution if the lines represented by the equations in the $xy$-plane are distinct and parallel. Two lines represented by equations in standard form $Ax+By=C$, where $A$, $B$, and $C$ are constants, are parallel if the coefficients for $x$ and $y$ in one equation are proportional to the corresponding coefficients in the other equation. The first equation in the given system can be written in standard form by subtracting $30y$ from both sides of the equation to yield $48x-102y=24$. The second equation in the given system can be written in standard form by adding $16x$ to both sides of the equation to yield $16x+ry=\frac{1}{6}$. The coefficient of $x$ in this second equation, $16$, is $\frac{1}{3}$ times the coefficient of $x$ in the first equation, $48$. For the lines to be parallel, the coefficient of $y$ in the second equation, $r$, must also be $\frac{1}{3}$ times the coefficient of $y$ in the first equation, $-102$. Thus, $r=\frac{1}{3}(-102)$, or $r=-34$. Therefore, if the given system has no solution, the value of $r$ is $-34$.$EXPL$ WHERE id = '45a534d0' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Let $x$ represent the total mass, in grams, of the first piece, and let $y$ represent the total mass, in grams, of the second piece. It's given that the sample has a total mass of $50.0$ grams. Therefore, the equation $x+y=50.0$ represents this situation. It's also given that the sample is $50.0\%$ silicon by mass. Therefore, the total mass of the silicon in the sample is $0.500(50.0)$, or $25.0$, grams. It's also given that the first piece was $30.0\%$ silicon by mass and the second piece was $80.0\%$ silicon by mass. Therefore, the masses, in grams, of the silicon in the first and second pieces can be represented by the expressions $0.300x$ and $0.800y$, respectively. Since the sample was created by combining the first and second pieces, and the total mass of the silicon in the sample is $25.0$ grams, the equation $0.300x+0.800y=25.0$ represents this situation. Subtracting $y$ from both sides of the equation $x+y=50.0$ yields $x=50.0-y$. Substituting $50.0-y$ for $x$ in the equation $0.300x+0.800y=25.0$ yields $0.300(50.0-y)+0.800y=25.0$. Distributing $0.300$ on the left-hand side of this equation yields $15.0-0.300y+0.800y=25.0$. Combining like terms on the left-hand side of this equation yields $15.0+0.500y=25.0$. Subtracting $15.0$ from both sides of this equation yields $0.500y=10.0$. Dividing both sides of this equation by $0.500$ yields $y=20.0$. Substituting $20.0$ for $y$ in the expression representing the mass, in grams, of the silicon in the second piece, $0.800y$, yields $0.800(20.0)$, or $16.0$. Therefore, the mass, in grams, of the silicon in the second piece is $16.0$.
Choice A is incorrect. This is the mass, in grams, of the silicon in the first piece, not the second piece.
Choice C is incorrect. This is the total mass, in grams, of the second piece, not the mass, in grams, of the silicon in the second piece.
Choice D is incorrect. This is the total mass, in grams, of the first piece, not the mass, in grams, of the silicon in the second piece.$EXPL$ WHERE id = '7866a908' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Subtracting the second equation, $4x-8y=9$, from the first equation, $7x-5y=4$, results in $(7x-5y)-(4x-8y)=4-9$, or $7x-5y-4x+8y=5$. Combining like terms on the left-hand side of this equation yields $3x+3y=-5$.
Choice A is incorrect and may result from miscalculating $4-9$ as $-13$. Choice C is incorrect and may result from miscalculating $4-9$ as $5$. Choice D is incorrect and may result from adding $9$ to $4$ instead of subtracting $9$ from $4$.$EXPL$ WHERE id = '52cb8ea4' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $35$. The first equation in the given system of equations defines $y$ as $4x+1$. Substituting $4x+1$ for $y$ in the second equation in the given system of equations yields $4(4x+1)=15x-8$. Applying the distributive property on the left-hand side of this equation yields $16x+4=15x-8$. Subtracting $15x$ from each side of this equation yields $x+4=-8$. Subtracting $4$ from each side of this equation yields $x=-12$. Substituting $-12$ for $x$ in the first equation of the given system of equations yields $y=4(-12)+1$, or $y=-47$. Substituting $-12$ for $x$ and $-47$ for $y$ into the expression $x-y$ yields $-12-(-47)$, or $35$.$EXPL$ WHERE id = '1362ccde' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. A system of two linear equations has infinitely many solutions if one equation is equivalent to the other. This means that when the two equations are written in the same form, each coefficient or constant in one equation is equal to the corresponding coefficient or constant in the other equation multiplied by the same number. The equations in the given system of equations are written in the same form, with $x$ and $y$ on the left-hand side and a constant on the right-hand side of the equation. The coefficient of $y$ in the second equation is equal to the coefficient of $y$ in the first equation multiplied by 3. Therefore, $a$, the coefficient of $x$ in the second equation, must be equal to 3 times the coefficient of $x$ in the first equation: $a = \left(\frac{1}{2}\right)(3)$, or $a = \frac{3}{2}$.

Choices A, B, and C are incorrect. When $a = -\frac{1}{2}$, $a = 0$, or $a = \frac{1}{2}$, the given system of equations has one solution.$EXPL$ WHERE id = 'e1248a5c' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The number of hours Morgan spent running or biking can be calculated by dividing the distance she traveled during that activity by her speed, in miles per hour, for that activity. So the number of hours she ran can be represented by the expression $\frac{r}{5}$, and the number of hours she biked can be represented by the expression $\frac{b}{10}$. It's given that she biked for twice as many hours as she ran, so this can be represented by the equation $\frac{b}{10} = 2\left(\frac{r}{5}\right)$, which can be rewritten as $b = 4r$. It's also given that she ran $r$ miles and biked $b$ miles, and that she ran and biked a total of 200 miles. This can be represented by the equation $r + b = 200$. Substituting $4r$ for $b$ in this equation yields $r + 4r = 200$, or $5r = 200$. Solving for $r$ yields $r = 40$. Determining the number of miles she biked, $b$, can be found by substituting 40 for $r$ in $r + b = 200$, which yields $40 + b = 200$. Solving for $b$ yields $b = 160$.

Choices A, B, and C are incorrect because they don't satisfy that Morgan biked for twice as many hours as she ran. In choice A, if she biked 80 miles, then she ran 120 miles, which means she biked for 8 hours and ran for 24 hours. In choice B, if she biked 100 miles, then she ran 100 miles, which means she biked for 10 hours and ran for 20 hours. In choice C, if she biked 120 miles, then she ran for 80 miles, which means she biked for 12 hours and ran for 16 hours.$EXPL$ WHERE id = '70feb725' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $8$. The given system of equations can be solved using the elimination method. Multiplying both sides of the second equation in the given system by $-2$ yields $-2ty = -1 - 4x$, or $-1 - 4x = -2ty$. Adding this equation to the first equation in the given system, $4x - 6y = 10y + 2$, yields $(4x - 6y) + (-1 - 4x) = (10y + 2) + (-2ty)$, or $-1 - 6y = 10y - 2ty + 2$. Subtracting $10y$ from both sides of this equation yields $(-1 - 6y) - (10y) = (10y - 2ty + 2) - (10y)$, or $-1 - 16y = -2ty + 2$. If the given system has no solution, then the equation $-1 - 16y = -2ty + 2$ has no solution. If this equation has no solution, the coefficients of $y$ on each side of the equation, $-16$ and $-2t$, must be equal, which yields the equation $-16 = -2t$. Dividing both sides of this equation by $-2$ yields $8 = t$. Thus, if the system has no solution, the value of $t$ is $8$.

Alternate approach: A system of two linear equations in two variables, $x$ and $y$, has no solution if the lines represented by the equations in the $xy$-plane are parallel and distinct. Lines represented by equations in the form $Ax + By = C$, where $A$, $B$, and $C$ are constant terms, are parallel if the ratio of the $x$-coefficients is equal to the ratio of the $y$-coefficients, and distinct if the ratio of the $x$-coefficients are not equal to the ratio of the constant terms. Subtracting $10y$ from both sides of the first equation in the given system yields $(4x - 6y) - (10y) = (10y + 2) - (10y)$, or $4x - 16y = 2$. Subtracting $2x$ from both sides of the second equation in the given system yields $(ty) - (2x) = \left(\frac{1}{2} + 2x\right) - (2x)$, or $-2x + ty = \frac{1}{2}$. The ratio of the $x$-coefficients for these equations is $-\frac{2}{4}$, or $-\frac{1}{2}$. The ratio of the $y$-coefficients for these equations is $-\frac{t}{16}$. The ratio of the constant terms for these equations is $\frac{1/2}{2}$, or $\frac{1}{4}$. Since the ratio of the $x$-coefficients, $-\frac{1}{2}$, is not equal to the ratio of the constants, $\frac{1}{4}$, the lines represented by the equations are distinct. Setting the ratio of the $x$-coefficients equal to the ratio of the $y$-coefficients yields $-\frac{1}{2} = -\frac{t}{16}$. Multiplying both sides of this equation by $-16$ yields $\left(-\frac{1}{2}\right)(-16) = \left(-\frac{t}{16}\right)(-16)$, or $t = 8$. Therefore, when $t = 8$, the lines represented by these equations are parallel. Thus, if the system has no solution, the value of $t$ is $8$.$EXPL$ WHERE id = 'f75bd744' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $-28$. A system of two linear equations in two variables, $x$ and $y$, has no solution if the lines represented by the equations in the $xy$-plane are distinct and parallel. The graphs of two lines in the $xy$-plane represented by equations in the form $Ax + By = C$, where $A$, $B$, and $C$ are constants, are parallel if the coefficients for $x$ and $y$ in one equation are proportional to the corresponding coefficients for $x$ and $y$ in the other equation. The first equation in the given system, $48x - 64y = 48y + 24$, can be written in the form $Ax + By = C$ by subtracting $48y$ from both sides of the equation to yield $48x - 112y = 24$. The second equation in the given system, $ry = \frac{1}{8} - 12x$, can be written in the form $Ax + By = C$ by adding $12x$ to both sides of the equation to yield $12x + ry = \frac{1}{8}$. The coefficient of $x$ in the second equation is $\frac{1}{4}$ times the coefficient of $x$ in the first equation. That is, $48\left(\frac{1}{4}\right) = 12$. For the lines to be parallel, the coefficient of $y$ in the second equation must also be $\frac{1}{4}$ times the coefficient of $y$ in the first equation. Therefore, $-112\left(\frac{1}{4}\right) = r$, or $-28 = r$. Thus, if the given system has no solution, the value of $r$ is $-28$.$EXPL$ WHERE id = 'b5f62071' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $87$. It's given that in August, the car dealer completed $15$ more than $3$ times the number of sales the car dealer completed in September. Let $x$ represent the number of sales the car dealer completed in September. It follows that $3x + 15$ represents the number of sales the car dealer completed in August. It's also given that in August and September, the car dealer completed $363$ sales. It follows that $x + (3x + 15) = 363$, or $4x + 15 = 363$. Subtracting $15$ from each side of this equation yields $4x = 348$. Dividing each side of this equation by $4$ yields $x = 87$. Therefore, the car dealer completed $87$ sales in September.$EXPL$ WHERE id = '4f1342d6' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. A system of two linear equations in two variables, $x$ and $y$, has zero solutions if the lines representing the equations in the $xy$-plane are distinct and parallel. Two lines are distinct and parallel if they have the same slope but different $y$-intercepts. Each equation in the given system can be written in slope-intercept form $y = mx + b$, where $m$ is the slope of the line representing the equation in the $xy$-plane and $(0, b)$ is the $y$-intercept. Adding $12x$ to both sides of the first equation in the given system of equations, $-12x + 14y = 36$, yields $14y = 12x + 36$. Dividing both sides of this equation by $14$ yields $y = \frac{6}{7}x + \frac{18}{7}$. It follows that the first equation in the given system of equations has a slope of $\frac{6}{7}$ and a $y$-intercept of $\left(0, \frac{18}{7}\right)$. Adding $6x$ to both sides of the second equation in the given system of equations, $-6x + 7y = -18$, yields $7y = 6x - 18$. Dividing both sides of this equation by $7$ yields $y = \frac{6}{7}x - \frac{18}{7}$. It follows that the second equation in the given system of equations has a slope of $\frac{6}{7}$ and a $y$-intercept of $\left(0, -\frac{18}{7}\right)$. Since the slopes of these lines are the same and the $y$-intercepts are different, it follows that the given system of equations has zero solutions.

Alternate approach: To solve the system by elimination, multiplying the second equation in the given system of equations, $-6x + 7y = -18$, by $-2$ yields $12x - 14y = 36$. Adding this equation to the first equation in the given system of equations, $-12x + 14y = 36$, yields $(-12x + 12x) + (-14y + 14y) = 36 + 36$, or $0 = 72$. Since this equation isn't true, the given system of equations has zero solutions.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '797a81fb' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Dividing each side of the second equation in the given system by $4$ yields $7x + 6y = 5$. It follows that the two equations in the given system are equivalent and any point that lies on the graph of one equation will also lie on the graph of the other equation. Substituting $r$ for $y$ in the equation $7x + 6y = 5$ yields $7x + 6r = 5$. Subtracting $6r$ from each side of this equation yields $7x = -6r + 5$. Dividing each side of this equation by $7$ yields $x = -\frac{6r}{7} + \frac{5}{7}$. Therefore, the point $\left(-\frac{6r}{7} + \frac{5}{7}, r\right)$ lies on the graph of each equation in the $xy$-plane for each real number $r$.

Choice A is incorrect. Substituting $r$ for $x$ in the equation $7x + 6y = 5$ yields $7r + 6y = 5$. Subtracting $7r$ from each side of this equation yields $6y = -7r + 5$. Dividing each side of this equation by $6$ yields $y = -\frac{7r}{6} + \frac{5}{6}$. Therefore, the point $\left(r, -\frac{7r}{6} + \frac{5}{6}\right)$, not the point $\left(r, -\frac{6r}{7} + \frac{5}{7}\right)$, lies on the graph of each equation.

Choice B is incorrect. Substituting $r$ for $x$ in the equation $7x + 6y = 5$ yields $7r + 6y = 5$. Subtracting $7r$ from each side of this equation yields $6y = -7r + 5$. Dividing each side of this equation by $6$ yields $y = -\frac{7r}{6} + \frac{5}{6}$. Therefore, the point $\left(r, -\frac{7r}{6} + \frac{5}{6}\right)$, not the point $\left(r, \frac{7r}{6} + \frac{5}{6}\right)$, lies on the graph of each equation.

Choice C is incorrect. Substituting $\frac{r}{4} + 5$ for $x$ in the equation $7x + 6y = 5$ yields $7\left(\frac{r}{4} + 5\right) + 6y = 5$, or $\left(\frac{7r}{4} + 35\right) + 6y = 5$. Subtracting $\left(\frac{7r}{4} + 35\right)$ from each side of this equation yields $6y = -\frac{7r}{4} - 35 + 5$, or $6y = -\frac{7r}{4} - 30$. Dividing each side of this equation by $6$ yields $y = -\frac{7r}{24} - 5$. Therefore, the point $\left(\frac{r}{4} + 5, -\frac{7r}{24} - 5\right)$, not the point $\left(\frac{r}{4} + 5, -\frac{r}{4} + 20\right)$, lies on the graph of each equation.$EXPL$ WHERE id = '979c6ebc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{2}{7}$. It's given that the system has infinitely many solutions. A system of two linear equations has infinitely many solutions if and only if the two linear equations are equivalent. Multiplying each side of the first equation in the system by $\frac{35}{4}$ yields $\frac{35}{4}\left(\frac{2}{5}x + \frac{7}{5}y\right) = \frac{35}{4}\left(\frac{2}{7}\right)$, or $\frac{7}{2}x + \frac{49}{4}y = \frac{5}{2}$. Since this equation is equivalent to the second equation and has the same right side as the second equation, the coefficients of $x$ and $y$, respectively, should also be the same. It follows that $g = \frac{7}{2}$ and $k = \frac{49}{4}$. Therefore, the value of $\frac{g}{k}$ is $\frac{\frac{7}{2}}{\frac{49}{4}}$, or $\frac{2}{7}$. Note that $2/7$, $.2857$, $0.285$, and $0.286$ are examples of ways to enter a correct answer.$EXPL$ WHERE id = '571174f3' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that the graphs of the given system of equations intersect at the point $(4, y)$. Therefore, $(4, y)$ is the solution to the given system. Multiplying the first equation in the given system by $-2$ yields $-2ax - 2by = -144$. Adding this equation to the second equation in the system yields $(-2a + 6)x + (-2b + 2b)y = (-144 + 56)$, or $(-2a + 6)x = -88$. Since $(4, y)$ is the solution to the system, the value of $a$ can be found by substituting $4$ for $x$ in this equation, which yields $(-2a + 6)(4) = -88$. Dividing both sides of this equation by $4$ yields $-2a + 6 = -22$. Subtracting $6$ from both sides of this equation yields $-2a = -28$. Dividing both sides of this equation by $-2$ yields $a = 14$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '1b1deebe' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $6$. A system of two linear equations in two variables, $x$ and $y$, has no solution if the lines represented by the equations in the $xy$-plane are parallel and distinct. Lines represented by equations in standard form, $Ax + By = C$ and $Dx + Ey = F$, are parallel if the coefficients for $x$ and $y$ in one equation are proportional to the corresponding coefficients in the other equation, meaning $\frac{D}{A} = \frac{E}{B}$; and the lines are distinct if the constants are not proportional, meaning $\frac{F}{C}$ is not equal to $\frac{D}{A}$ or $\frac{E}{B}$. The first equation in the given system is $\frac{3}{2}y - \frac{1}{4}x = \frac{2}{3} - \frac{3}{2}y$. Multiplying each side of this equation by $12$ yields $18y - 3x = 8 - 18y$. Adding $18y$ to each side of this equation yields $36y - 3x = 8$, or $-3x + 36y = 8$. The second equation in the given system is $\frac{1}{2}x + \frac{3}{2} = py + \frac{9}{2}$. Multiplying each side of this equation by $2$ yields $x + 3 = 2py + 9$. Subtracting $2py$ from each side of this equation yields $x + 3 - 2py = 9$. Subtracting $3$ from each side of this equation yields $x - 2py = 6$. Therefore, the two equations in the given system, written in standard form, are $-3x + 36y = 8$ and $x - 2py = 6$. As previously stated, if this system has no solution, the lines represented by the equations in the $xy$-plane are parallel and distinct, meaning the proportion $\frac{1}{-3} = \frac{-2p}{36}$, or $-\frac{1}{3} = -\frac{p}{18}$, is true and the proportion $\frac{6}{8} = \frac{1}{-3}$ is not true. The proportion $\frac{6}{8} = \frac{1}{-3}$ is not true. Multiplying each side of the true proportion, $-\frac{1}{3} = -\frac{p}{18}$, by $-18$ yields $6 = p$. Therefore, if the system has no solution, then the value of $p$ is $6$.$EXPL$ WHERE id = 'ff501705' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{3}{2}$. One method for solving the system of equations for $y$ is to add corresponding sides of the two equations. Adding the left-hand sides gives $(-x + y) + (x + 3y)$, or $4y$. Adding the right-hand sides yields $-3.5 + 9.5 = 6$. It follows that $4y = 6$. Finally, dividing both sides of $4y = 6$ by $4$ yields $y = \frac{6}{4}$ or $\frac{3}{2}$. Note that $3/2$ and $1.5$ are examples of ways to enter a correct answer.$EXPL$ WHERE id = 'd1b66ae6' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. A system of two linear equations in two variables, $x$ and $y$, has no solution when the lines in the $xy$-plane representing the equations are parallel and distinct. Two lines are parallel and distinct if their slopes are the same and their $y$-intercepts are different. The slope of the graph of the given equation, $3x = 36y - 45$, in the $xy$-plane can be found by rewriting the equation in the form $y = mx + b$, where $m$ is the slope of the graph and $(0, b)$ is the $y$-intercept. Adding $45$ to each side of the given equation yields $3x + 45 = 36y$. Dividing each side of this equation by $36$ yields $\frac{1}{12}x + \frac{5}{4} = y$, or $y = \frac{1}{12}x + \frac{5}{4}$. It follows that the slope of the graph of the given equation is $\frac{1}{12}$ and the $y$-intercept is $\left(0, \frac{5}{4}\right)$. Therefore, the graph of the second equation in the system must also have a slope of $\frac{1}{12}$, but must not have a $y$-intercept of $\left(0, \frac{5}{4}\right)$. Multiplying each side of the equation given in choice B by $\frac{1}{4}$ yields $\frac{1}{12}x = y$, or $y = \frac{1}{12}x$. It follows that the graph representing the equation in choice B has a slope of $\frac{1}{12}$ and a $y$-intercept of $(0, 0)$. Since the slopes of the graphs of the two equations are equal and the $y$-intercepts of the graphs of the two equations are different, the equation in choice B could be the second equation in the system.

Choice A is incorrect. This equation can be rewritten as $y = \frac{1}{4}x$. It follows that the graph of this equation has a slope of $\frac{1}{4}$, so the system consisting of this equation and the given equation has exactly one solution, rather than no solution.

Choice C is incorrect. This equation can be rewritten as $y = \frac{1}{12}x + \frac{5}{4}$. It follows that the graph of this equation has a slope of $\frac{1}{12}$ and a $y$-intercept of $\left(0, \frac{5}{4}\right)$, so the system consisting of this equation and the given equation has infinitely many solutions, rather than no solution.

Choice D is incorrect. This equation can be rewritten as $y = \frac{1}{36}x + \frac{5}{4}$. It follows that the graph of this equation has a slope of $\frac{1}{36}$, so the system consisting of this equation and the given equation has exactly one solution, rather than no solution.$EXPL$ WHERE id = '4becad44' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $3$. Adding the second equation to the first equation in the given system of equations yields $(2(8x) - 2(8x)) + (4(7y) + 4(7y)) = 12 + 12$, or $8(7y) = 24$. Dividing both sides of this equation by $8$ yields $7y = 3$. Substituting $3$ for $7y$ in the first equation, $2(8x) + 4(7y) = 12$, yields $2(8x) + 4(3) = 12$, or $2(8x) + 12 = 12$. Subtracting $12$ from both sides of this equation yields $2(8x) = 0$. Dividing both sides of this equation by $2$ yields $8x = 0$. Substituting $0$ for $8x$ and $3$ for $7y$ in the expression $8x + 7y$ yields $0 + 3$, or $3$. Therefore, the value of $8x + 7y$ is $3$.$EXPL$ WHERE id = 'edc1b7b7' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. A line in the $xy$-plane that passes through the points $(x_1, y_1)$ and $(x_2, y_2)$ has slope $m$, where $m = \frac{y_2 - y_1}{x_2 - x_1}$, and can be defined by an equation of the form $y - y_1 = m(x - x_1)$. One of the lines shown in the graph passes through the points $(8, 0)$ and $(3, 4)$. Substituting $8$ for $x_1$, $0$ for $y_1$, $3$ for $x_2$, and $4$ for $y_2$ in the equation $m = \frac{y_2 - y_1}{x_2 - x_1}$ yields $m = \frac{4 - 0}{3 - 8}$, or $m = -\frac{4}{5}$. Substituting $-\frac{4}{5}$ for $m$, $8$ for $x_1$, and $0$ for $y_1$ in the equation $y - y_1 = m(x - x_1)$ yields $y - 0 = -\frac{4}{5}(x - 8)$, which is equivalent to $y = -\frac{4}{5}x + \frac{32}{5}$. Adding $\frac{4}{5}x$ to both sides of this equation yields $\frac{4}{5}x + y = \frac{32}{5}$. Multiplying both sides of this equation by $-10$ yields $-8x - 10y = -64$. Therefore, an equation of this line is $-8x - 10y = -64$. Similarly, the other line shown in the graph passes through the points $(8, 0)$ and $(3, 2)$. Substituting $8$ for $x_1$, $0$ for $y_1$, $3$ for $x_2$, and $2$ for $y_2$ in the equation $m = \frac{y_2 - y_1}{x_2 - x_1}$ yields $m = \frac{2 - 0}{3 - 8}$, or $m = -\frac{2}{5}$. Substituting $-\frac{2}{5}$ for $m$, $8$ for $x_1$, and $0$ for $y_1$ in the equation $y - y_1 = m(x - x_1)$ yields $y - 0 = -\frac{2}{5}(x - 8)$, which is equivalent to $y = -\frac{2}{5}x + \frac{16}{5}$. Adding $\frac{2}{5}x$ to both sides of this equation yields $\frac{2}{5}x + y = \frac{16}{5}$. Multiplying both sides of this equation by $10$ yields $4x + 10y = 32$. Therefore, an equation of this line is $4x + 10y = 32$. So, the system of linear equations represented by the lines shown is $4x + 10y = 32$ and $-8x - 10y = -64$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '3f5a3602' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that an equation for the exponential model shown can be written as $y = a(b)^x$, where $a$ and $b$ are positive constants. For an exponential model written in this form, if the value of $b$ is greater than $0$ but less than $1$, the model is decreasing. If the value of $b$ is greater than $1$, the model is increasing. The exponential model shown is decreasing. Therefore, the value of $b$ is greater than $0$ but less than $1$. Of the given choices, only $0.83$ is a value greater than $0$ but less than $1$. Thus, $0.83$ is closest to the value of $b$.
Choice B is incorrect and may result from conceptual or calculation errors.
Choice C is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'fb866265' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. An equation of a line of best fit for data set F can be written in the form $y = a + bx$, where $a$ is the $y$-coordinate of the $y$-intercept of the line of best fit and $b$ is the slope. The line of best fit shown for data set E has a $y$-intercept at approximately $(0, 12)$. It's given that data set F is created by multiplying the $y$-coordinate of each data point from data set E by $3.9$. It follows that a line of best fit for data set F has a $y$-intercept at approximately $(0, 12(3.9))$, or $(0, 46.8)$. Therefore, the value of $a$ is approximately $46.8$. The slope of a line that passes through points $(x_1, y_1)$ and $(x_2, y_2)$ can be calculated as $\frac{y_2-y_1}{x_2-x_1}$. Since the line of best fit shown for data set E passes approximately through the point $(12, 30)$, it follows that a line of best fit for data set F passes approximately through the point $(12, 30(3.9))$, or $(12, 117)$. Substituting $(0, 46.8)$ and $(12, 117)$ for $(x_1, y_1)$ and $(x_2, y_2)$, respectively, in $\frac{y_2-y_1}{x_2-x_1}$ yields $\frac{117-46.8}{12-0}$, which is equivalent to $\frac{70.2}{12}$, or $5.85$. Therefore, the value of $b$ is approximately $5.85$, or approximately $5.9$. Thus, $y = 46.8 + 5.9x$ could be an equation of a line of best fit for data set F.
Choice B is incorrect and may result from conceptual or calculation errors.
Choice C is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect. This could be an equation of a line of best fit for data set E, not data set F.$EXPL$ WHERE id = '2e8027b0' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The given equation is in slope-intercept form, or $y = mx + b$, where $m$ is the value of the slope of the line of best fit. Therefore, the slope of the line of best fit is $0.096$. From the definition of slope, it follows that an increase of $1$ in the $x$-value corresponds to an increase of $0.096$ in the $y$-value. Therefore, the line of best fit predicts that for each year between 1940 and 2010, the minimum wage will increase by $0.096$ dollar per hour.
Choice B is incorrect and may result from using the $y$-coordinate of the $y$-intercept as the average increase, instead of the slope. Choice C is incorrect and may result from using the 10-year increments given on the $x$-axis to incorrectly interpret the slope of the line of best fit. Choice D is incorrect and may result from using the $y$-coordinate of the $y$-intercept as the average increase, instead of the slope, and from using the 10-year increments given on the $x$-axis to incorrectly interpret the slope of the line of best fit.$EXPL$ WHERE id = 'd6af3572' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. On the line of best fit, $d$ increases from approximately $480$ to $880$ between $t = 12$ and $t = 24$. The slope of the line of best fit is the difference in $d$-values divided by the difference in $t$-values, which gives $\frac{880-480}{24-12} = \frac{400}{12}$, or approximately $33$. Writing the equation of the line of best fit in slope-intercept form gives $d = 33t + b$, where $b$ is the $y$-coordinate of the $y$-intercept. This equation is satisfied by all points on the line, so $d = 480$ when $t = 12$. Thus, $480 = 33(12) + b$, which is equivalent to $480 = 396 + b$. Subtracting $396$ from both sides of this equation gives $b = 84$. Therefore, an equation for the line of best fit could be $d = 33t + 84$.
Choice A is incorrect and may result from an error in calculating the slope and misidentifying the $y$-coordinate of the $y$-intercept of the graph as the value of $d$ at $t = 10$ rather than the value of $d$ at $t = 0$. Choice B is incorrect and may result from using the smallest value of $t$ on the graph as the slope and misidentifying the $y$-coordinate of the $y$-intercept of the graph as the value of $d$ at $t = 10$ rather than the value of $d$ at $t = 0$. Choice C is incorrect and may result from misidentifying the $y$-coordinate of the $y$-intercept as the smallest value of $d$ on the graph.$EXPL$ WHERE id = '1e1027a7' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $285$. The number of people predicted to visit the beach each day is represented by the $y$-values of the line of best fit, and the average temperature, in degrees Celsius ($^\circ\text{C}$), is represented by the $x$-values. Since the slope of the line of best fit is approximately $57$, the $y$-value, or the number of people predicted to visit the beach each day, increases by $57$ for every $x$-value increase of $1$, or every $1^\circ\text{C}$ increase in average temperature. Therefore, an increase of $5^\circ\text{C}$ in average temperature corresponds to a $y$-value increase of $57(5) = 285$ additional people per day predicted to visit the beach.$EXPL$ WHERE id = 'd0430601' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{9}{2}$. It's given that the scatterplot shows the relationship between the length of time $y$, in hours, a certain bird spent in flight and the number of days after January $11$, $x$. Since January $13$ is $2$ days after January $11$, it follows that January $13$ corresponds to an $x$-value of $2$ in the scatterplot. In the scatterplot, when $x = 2$, the corresponding value of $y$ is $6$. In other words, on January $13$, the bird spent $6$ hours in flight. Since January $15$ is $4$ days after January $11$, it follows that January $15$ corresponds to an $x$-value of $4$ in the scatterplot. In the scatterplot, when $x = 4$, the corresponding value of $y$ is $15$. In other words, on January $15$, the bird spent $15$ hours in flight. Therefore, the average rate of change, in hours per day, of the length of time the bird spent in flight on January $13$ to the length of time the bird spent in flight on January $15$ is the difference in the length of time, in hours, the bird spent in flight divided by the difference in the number of days after January $11$, or $\frac{15-6}{4-2}$, which is equivalent to $\frac{9}{2}$. Note that $9/2$ and $4.5$ are examples of ways to enter a correct answer.$EXPL$ WHERE id = '7b52985c' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The data in the scatterplot roughly fall in the shape of a downward-opening parabola; therefore, the coefficient for the $x^2$ term must be negative. Based on the location of the data points, the $y$-intercept of the parabola should be somewhere between $740$ and $760$. Therefore, of the equations given, the best model is $y = -1.674x^2 + 19.76x + 745.73$.
Choices A and C are incorrect. The positive coefficient of the $x^2$ term means that these equations each define upward-opening parabolas, whereas a parabola that fits the data in the scatterplot must open downward. Choice B is incorrect because it defines a parabola with a $y$-intercept that has a negative $y$-coordinate, whereas a parabola that fits the data in the scatterplot must have a $y$-intercept with a positive $y$-coordinate.$EXPL$ WHERE id = 'e821a26d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. From the shape of the cluster of points, the line of best fit should pass roughly through the points $(1, 200)$ and $(2.5, 350)$. Therefore, these two points can be used to find an approximate equation for the line of best fit. The slope of this line of best fit is therefore $\frac{y_2-y_1}{x_2-x_1} = \frac{350-200}{2.5-1}$, or $100$. The equation for the line of best fit, in slope-intercept form, is $y = 100x + b$ for some value of $b$. Using the point $(1, 200)$, $1$ can be substituted for $x$ and $200$ can be substituted for $y$: $200 = 100(1) + b$, or $b = 100$. Substituting this value into the slope-intercept form of the equation gives $y = 100x + 100$.
Choice A is incorrect. The line defined by $y = 200x + 100$ passes through the points $(1, 300)$ and $(2, 500)$, both of which are well above the cluster of points, so it cannot be a line of best fit. Choice C is incorrect. The line defined by $y = 50x + 100$ passes through the points $(1, 150)$ and $(2, 200)$, both of which lie at the bottom of the cluster of points, so it cannot be a line of best fit. Choice D is incorrect and may result from correctly calculating the slope of a line of best fit but incorrectly assuming the $y$-intercept is at $(0,0)$.$EXPL$ WHERE id = '79137c1b' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that for $x > 0$, $f(x)$ is equal to $201\%$ of $x$. This is equivalent to $f(x) = \frac{201}{100}x$, or $f(x) = 2.01x$, for $x > 0$. This function indicates that as $x$ increases, $f(x)$ also increases, which means $f$ is an increasing function. Furthermore, $f(x)$ increases at a constant rate of $2.01$ for each increase of $x$ by $1$. A function with a constant rate of change is linear. Thus, the function $f$ can be described as an increasing linear function.
Choice A is incorrect and may result from conceptual errors.
Choice B is incorrect and may result from conceptual errors.
Choice C is incorrect. This could describe the function $f(x) = (2.01)^x$, where $f(x)$ is equal to $201\%$ of $f(x - 1)$, not $x$, for $x > 0$.$EXPL$ WHERE id = '9b5b23fc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. Account A starts with \$500 and earns interest at $6\%$ per year, so in the first year Account A earns (500)(0.06) = \$30, which is greater than the \$25 that Account B earns that year. Compounding interest can be modeled by an increasing exponential function, so each year Account A will earn more money than it did the previous year. Therefore, each year Account A earns at least \$30 in interest. Since Account B always earns \$25 each year, Account A always earns more money per year than Account B.
Choices B and D are incorrect. Account A earns \$30 in the first year, which is greater than the \$25 Account B earns in the first year. Therefore, neither the statement that Account A always earns less money per year than Account B nor the statement that Account A earns less money than Account B at first can be true. Choice C is incorrect. Since compounding interest can be modeled by an increasing exponential function, each year Account A will earn more money than it did the previous year. Therefore, Account A always earns at least \$30 per year, which is more than the \$25 per year that Account B earns.$EXPL$ WHERE id = 'af142f8d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The predicted increase in total fat, in grams, for every increase of $1$ gram in total protein is represented by the slope of the line of best fit. Any two points on the line can be used to calculate the slope of the line as the change in total fat over the change in total protein. For instance, it can be estimated that the points $(20, 34)$ and $(30, 48)$ are on the line of best fit, and the slope of the line that passes through them is $\frac{48-34}{30-20} = \frac{14}{10}$, or $1.4$. Of the choices given, $1.5$ is the closest to the slope of the line of best fit.
Choices A, B, and D are incorrect and may be the result of incorrectly finding ordered pairs that lie on the line of best fit or of incorrectly calculating the slope.$EXPL$ WHERE id = '9d95e7ad' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The two diagonals of square ABCD divide the square into 4 congruent right triangles, where each triangle has a vertex at the origin of the graph shown. The formula for the area of a triangle is $A = \frac{1}{2}bh$, where $b$ is the base length of the triangle and $h$ is the height of the triangle. Each of the 4 congruent right triangles has a height of 5 units and a base length of 5 units. Therefore, the area of each triangle is $A = \frac{1}{2}(5)(5)$, or 12.5 square units. Since the 4 right triangles are congruent, the area of each is $\frac{1}{4}$ of the area of square ABCD. It follows that the area of the square ABCD is equal to $4 \times 12.5$, or 50 square units.\n\nChoices A and D are incorrect and may result from using 5 or 25, respectively, as the area of one of the 4 congruent right triangles formed by diagonals of square ABCD. However, the area of these triangles is 12.5. Choice B is incorrect and may result from using 5 as the length of one side of square ABCD. However, the length of a side of square ABCD is $5\sqrt{2}$.$EXPL$ WHERE id = 'cf53cb56' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Using the volume formula $V = \frac{7\pi k^3}{48}$ and the given information that the volume of the glass is 473 cubic centimeters, the value of $k$ can be found as follows:\n\n$473 = \frac{7\pi k^3}{48}$\n\n$k^3 = \frac{473(48)}{7\pi}$\n\n$k = \sqrt[3]{\frac{473(48)}{7\pi}} \approx 10.10690$\n\nTherefore, the value of $k$ is approximately 10.11 centimeters.\n\nChoices A, B, and C are incorrect. Substituting the values of $k$ from these choices in the formula results in volumes of approximately 7 cubic centimeters, 207 cubic centimeters, and 217 cubic centimeters, respectively, all of which contradict the given information that the volume of the glass is 473 cubic centimeters.$EXPL$ WHERE id = '37dde49f' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The area, $A$, of a triangle is given by the formula $A = \frac{1}{2}bh$, where $b$ is the base length and $h$ is the height of the triangle. It's given that a triangle has a base length of 56 centimeters and a height of 112 centimeters. Substituting 56 for $b$ and 112 for $h$ in the formula $A = \frac{1}{2}bh$ yields $A = \left(\frac{1}{2}\right)(56)(112)$, or $A = 3,136$. Therefore, the area, in square centimeters, of the triangle is $3,136$.\n\nChoice A is incorrect. This is the value of $56 + 112$, not $\left(\frac{1}{2}\right)(56)(112)$.\n\nChoice B is incorrect. This is the value of $\left(\frac{1}{4}\right)(56)(112)$, not $\left(\frac{1}{2}\right)(56)(112)$.\n\nChoice D is incorrect. This is the value of $(56)(112)$, not $\left(\frac{1}{2}\right)(56)(112)$.$EXPL$ WHERE id = '468613c0' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The total volume of the cylindrical can is found by multiplying the area of the base of the can, $75 \text{ cm}^2$, by the height of the can, 10 cm, which yields $750 \text{ cm}^3$. If the syrup needed to fill the can has a volume of $110 \text{ cm}^3$, then the remaining volume for the pieces of fruit is $750 - 110 = 640 \text{ cm}^3$.\n\nChoice A is incorrect because if the fruit had a volume of $7.5 \text{ cm}^3$, there would be $750 - 7.5 = 742.5 \text{ cm}^3$ of syrup needed to fill the can to the top. Choice B is incorrect because if the fruit had a volume of $185 \text{ cm}^3$, there would be $750 - 185 = 565 \text{ cm}^3$ of syrup needed to fill the can to the top. Choice D is incorrect because it is the total volume of the can, not just of the pieces of fruit.$EXPL$ WHERE id = 'a2e76b60' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The volume, $V$, of a right circular cylinder is given by the formula $V = \pi r^2 h$, where $\pi r^2$ is the area of the base of the cylinder and $h$ is the height. It's given that a right circular cylinder has a volume of 432 cubic centimeters and the area of the base is 24 square centimeters. Substituting 432 for $V$ and 24 for $\pi r^2$ in the formula $V = \pi r^2 h$ yields $432 = 24h$. Dividing both sides of this equation by 24 yields $18 = h$. Therefore, the height of the cylinder, in centimeters, is 18.\n\nChoice B is incorrect. This is the area of the base, in square centimeters, not the height, in centimeters, of the cylinder.\n\nChoice C is incorrect. This is the height, in centimeters, of a cylinder if its volume is 432 cubic centimeters and the area of its base is $2$, not 24, cubic centimeters.\n\nChoice D is incorrect. This is the height, in centimeters, of a cylinder if its volume is 432 cubic centimeters and the area of its base is $\frac{1}{24}$, not 24, cubic centimeters.$EXPL$ WHERE id = 'cecbdeba' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The volume, $V$, of a right circular cylinder is given by the formula $V = \pi r^2 h$, where $r$ is the radius of the base of the cylinder and $h$ is the height of the cylinder. It's given that a right circular cylinder has a height of 6 centimeters. Therefore, $h = 6$. It's also given that the cylinder has a base diameter of 22 centimeters. The radius of a circle is half the diameter of the circle. Since the base of a right circular cylinder is a circle, it follows that the radius of the base of the right circular cylinder is $\frac{22}{2}$, or 11, centimeters. Therefore, $r = 11$. Substituting 11 for $r$ and 6 for $h$ in the formula $V = \pi r^2 h$ yields $V = \pi(11)^2(6)$, which is equivalent to $V = \pi(121)(6)$, or $V = 726\pi$. Therefore, the volume, in cubic centimeters, of the cylinder is $726\pi$.\n\nChoice A is incorrect. This is the volume of a right circular cylinder that has a base diameter of $2\sqrt{22}$, not 22, centimeters and a height of 6 centimeters.\n\nChoice B is incorrect. This is the volume of a right circular cylinder that has a base diameter of $4\sqrt{11}$, not 22, centimeters and a height of 6 centimeters.\n\nChoice D is incorrect. This is the volume of a right circular cylinder that has a base diameter of 44, not 22, centimeters and a height of 6 centimeters.$EXPL$ WHERE id = 'ae33e0a1' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The area of a square is given by $s^2$, where $s$ is the length of each side of the square. It's given that the length of each side of a square is 94 cm. It follows that the area, in $\text{cm}^2$, of the square is $(94)^2$, or $94 \cdot 94$. Therefore, the expression that gives the area, in $\text{cm}^2$, of the square is $94 \cdot 94$.\n\nChoice A is incorrect and may result from conceptual errors.\n\nChoice B is incorrect and may result from conceptual errors.\n\nChoice C is incorrect. This expression gives the perimeter, in $\text{cm}$, of the square.$EXPL$ WHERE id = 'aef4fd8a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The area, $A$, of a triangle is given by $A = \left(\frac{1}{2}\right)bh$, where $b$ is the length of a base of the triangle and $h$ is the corresponding height of the triangle. It's given that a triangle has a base length of 10 centimeters and a corresponding height of 70 centimeters. Substituting 10 for $b$ and 70 for $h$ in the formula $A = \left(\frac{1}{2}\right)bh$ yields $A = \left(\frac{1}{2}\right)(10)(70)$, or $A = 350$. Therefore, the area, in square centimeters, of the triangle is $350$.\n\nChoice A is incorrect. This is the product of the given base and height of the triangle, not its area.\n\nChoice C is incorrect and may result from conceptual or calculation errors.\n\nChoice D is incorrect. This is the sum of the given base and height of the triangle, not its area.$EXPL$ WHERE id = '9c0a0eca' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $27$. It's given that a triangular prism has a volume of $216$ cubic centimeters ($\text{cm}^3$) and the volume of a triangular prism is equal to $Bh$, where $B$ is the area of the base and $h$ is the height of the prism. Therefore, $216 = Bh$. It's also given that the triangular prism has a height of 8 cm. Therefore, $h = 8$. Substituting 8 for $h$ in the equation $216 = Bh$ yields $216 = B(8)$. Dividing both sides of this equation by 8 yields $27 = B$. Therefore, the area, in $\text{cm}^2$, of the base of the prism is $27$.$EXPL$ WHERE id = '08b7a3f5' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that rectangles $ABCD$ and $QRST$ are similar, where $A$, $B$, $C$, and $D$ correspond to $Q$, $R$, $S$, and $T$, respectively. It follows that $\overline{AB}$ corresponds to $\overline{QR}$ and $\overline{AD}$ corresponds to $\overline{QT}$. If two rectangles are similar, then the lengths of their corresponding sides are proportional. It's given in the figure that the length of $\overline{AB}$ is 12 inches, the length of $\overline{QR}$ is 5 inches, and the length of $\overline{QT}$ is 10 inches. If $x$ is the length, in inches, of $\overline{AD}$, then $\frac{12}{5}$ is equivalent to $\frac{x}{10}$. Therefore, the value of $x$ can be found using the equation $\frac{12}{5} = \frac{x}{10}$. Multiplying each side of this equation by 10 yields $\frac{120}{5} = x$, or $24 = x$. Therefore, the length, in inches, of $\overline{AD}$ is 24.\n\nChoice A is incorrect and may result from conceptual or calculation errors.\n\nChoice C is incorrect and may result from conceptual or calculation errors.\n\nChoice D is incorrect. This is the length, in inches, of $\overline{QT}$, not $\overline{AD}$.$EXPL$ WHERE id = 'e9c5bfb2' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $4.41$. The area, $A$, of a circle is given by the formula $A = \pi r^2$, where $r$ is the radius of the circle. It's given that the area of the circle is $b\pi$ square inches, where $b$ is a constant, and the radius of the circle is $2.1$ inches. Substituting $b\pi$ for $A$ and $2.1$ for $r$ in the formula $A = \pi r^2$ yields $b\pi = \pi(2.1^2)$. Dividing both sides of this equation by $\pi$ yields $b = 4.41$. Therefore, the value of $b$ is $4.41$.$EXPL$ WHERE id = '6ae1360d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The area, $A$, of a circle is given by the formula $A = \pi r^2$, where $r$ represents the radius of the circle. It's given that circle $K$ has a radius of 4 millimeters ($\text{mm}$). Substituting 4 for $r$ in the formula $A = \pi r^2$ yields $A = \pi(4)^2$, or $A = 16\pi$. Therefore, the area of circle $K$ is $16\pi \text{ mm}^2$. It's given that circle $L$ has an area of $100\pi \text{ mm}^2$. Therefore, the total area, in $\text{mm}^2$, of circles $K$ and $L$ is $16\pi + 100\pi$, or $116\pi$.\n\nChoice A is incorrect. This is the sum of the radii, in $\text{mm}$, of circles $K$ and $L$ multiplied by $\pi$, not the total area, in $\text{mm}^2$, of the circles.\n\nChoice B is incorrect. This is the sum of the diameters, in $\text{mm}$, of circles $K$ and $L$ multiplied by $\pi$, not the total area, in $\text{mm}^2$, of the circles.\n\nChoice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '98c12e38' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $31$. The circumference of a circle is equal to $2\pi r$ centimeters, where $r$ represents the radius, in centimeters, of the circle, and the diameter of the circle is equal to $2r$ centimeters. It's given that a circle has a circumference of $31\pi$ centimeters. Therefore, $31\pi = 2\pi r$. Dividing both sides of this equation by $\pi$ yields $31 = 2r$. Since the diameter of the circle is equal to $2r$ centimeters, it follows that the diameter, in centimeters, of the circle is $31$.$EXPL$ WHERE id = '38517165' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that triangle $XYZ$ is similar to triangle $TUV$. Therefore, each side of triangle $XYZ$ is $k$ times its corresponding side of triangle $TUV$, where $k$ is a constant. It follows that the perimeter of triangle $XYZ$ is $k$ times the perimeter of triangle $TUV$. It's also given that $\overline{TU}$ corresponds to $\overline{XY}$ and the length of $\overline{TU}$ is 18. Let $x$ represent the length of $\overline{XY}$. It follows that $x = 18k$. The table shows that the perimeters of triangles $TUV$ and $XYZ$ are 37 and 333, respectively. It follows that $333 = 37k$, or $9 = k$. Substituting 9 for $k$ in the equation $x = 18k$ yields $x = (18)(9)$, or $x = 162$. Therefore, the length of $\overline{XY}$ is 162.\n\nChoice A is incorrect and may result from conceptual or calculation errors.\n\nChoice B is incorrect. This is the length of $\overline{TU}$, not the length of $\overline{XY}$.\n\nChoice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'e0874bc2' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The volume, $V$, of a right circular cylinder is given by $V = \pi r^2 h$, where $r$ is the radius of the circular base and $h$ is the height of the cylinder. It's given that the cylinder has a height of 8 meters and a base with a radius of 12 meters. Substituting 12 for $r$ and 8 for $h$ in $V = \pi r^2 h$ yields $V = \pi(12)^2(8)$, or $V = 1,152\pi$. Therefore, the volume, in $\text{m}^3$, of the cylinder is $1,152\pi$.\n\nChoice A is incorrect and may result from conceptual or calculation errors.\n\nChoice B is incorrect and may result from conceptual or calculation errors.\n\nChoice C is incorrect. This is the volume, in $\text{m}^3$, of a cylinder with a radius of 8 meters and a height of 12 meters.$EXPL$ WHERE id = 'a2659088' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The volume, $V$, of a sphere can be found using the formula $V = \frac{4}{3}\pi r^3$, where $r$ is the radius of the sphere. It's given that the sphere has a radius of $\frac{17}{5}$ feet. Substituting $\frac{17}{5}$ for $r$ in the formula $V = \frac{4}{3}\pi r^3$ yields $V = \frac{4}{3}\pi\left(\frac{17}{5}\right)^3$, which is equivalent to $V = \frac{4}{3}\pi\left(\frac{4,913}{125}\right)$, or $V = \frac{19,652\pi}{375}$. Therefore, the volume, in cubic feet, of the sphere is $\frac{19,652\pi}{375}$.\n\nChoice A is incorrect and may result from conceptual or calculation errors.\n\nChoice B is incorrect. This is the volume, in cubic feet, of a sphere with a radius of $\sqrt[3]{\frac{17}{5}}$ feet.\n\nChoice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'd621cffb' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. If the radius of container A is 16 centimeters and the radius of container B is $25\%$ longer than the radius of container A, then the radius of container B is $16 + (0.25)(16) = 20$ centimeters. The volume of a cylinder is $\pi r^2 h$, where $r$ is the radius of the cylinder and $h$ is its height. Substituting $r = 20$ and $h = 50$ into $\pi r^2 h$ yields that the volume of cylinder B is $\pi(20)^2(50) = 20,000\pi$ cubic centimeters.\n\nChoice A is incorrect and may result from multiplying the radius of cylinder B by the radius of cylinder A rather than squaring the radius of cylinder B. Choice C is incorrect and may result from multiplying the radius of cylinder B by 25 rather than squaring it. Choice D is incorrect and may result from taking the radius of cylinder B to be 25 centimeters rather than 20 centimeters.$EXPL$ WHERE id = '151eda3c' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The area of a square is $s^2$, where $s$ is the side length of the square. Therefore, the area of square B is $b^2$, where $b$ is the side length of square B. It's given that square A has side lengths that are 246 times the side lengths of square B. Therefore, the side length of square A can be represented by the expression $246b$. It follows that the area of square A is $(246b)^2$, or $60,516b^2$. It's given that the area of square A is $k$ times the area of square B, so $60,516b^2 = kb^2$. Therefore, the value of $k$ is $60,516$.\n\nChoice B is incorrect and may result from conceptual or calculation errors.\n\nChoice C is incorrect and may result from conceptual or calculation errors.\n\nChoice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '03c6994f' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The base of a cylinder is a circle with a diameter equal to the diameter of the cylinder. The volume, $V$, of a cylinder can be found by multiplying the area of the circular base, $A$, by the height of the cylinder, $h$, or $V = Ah$. The area of a circle can be found using the formula $A = \pi r^2$, where $r$ is the radius of the circle. It's given that the diameter of the cylinder is 8 inches. Thus, the radius of this circle is 4 inches. Therefore, the area of the circular base of the cylinder is $A = \pi(4)^2$, or $16\pi$ square inches. It's given that the height $h$ of the cylinder is 12 inches. Substituting $16\pi$ for $A$ and 12 for $h$ in the formula $V = Ah$ gives $V = 16\pi(12)$, or $192\pi$ cubic inches.\n\nChoice A is incorrect. This is the area of the circular base of the cylinder.\n\nChoice B is incorrect and may result from using 8, instead of 16, as the value of $r^2$ in the formula for the area of a circle.\n\nChoice D is incorrect and may result from using 8, instead of 4, for the radius of the circular base.$EXPL$ WHERE id = 'c0586eb5' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The volume, $V$, of a right square prism is given by the formula $V = s^2 h$, where $s$ represents the length of the edge of the base and $h$ represents the height of the prism. It's given that the volume of a right square prism is 2,880 cubic units and the length of the edge of the base is 6 units. Substituting 2,880 for $V$ and 6 for $s$ in the formula $V = s^2 h$ yields $2,880 = (6^2)h$, or $2,880 = 36h$. Dividing both sides of this equation by 36 yields $80 = h$. Therefore, the height, in units, of the prism is 80.\n\nChoice A is incorrect. This is the height, in units, of a right square prism where the length of the edge of the base is 6 units and the volume of the prism is $144\sqrt{30}$, not 2,880, units.\n\nChoice B is incorrect. This is the area, in square units, of the base, not the height, in units, of the prism.\n\nChoice C is incorrect. This is the height, in units, of a right square prism where the length of the edge of the base is 6 units and the volume of the prism is $864\sqrt{5}$, not 2,880, units.$EXPL$ WHERE id = 'e4b4e9ea' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The volume, $V$, of a cube can be found using the formula $V = s^3$, where $s$ is the edge length of the cube. It's given that a cube has an edge length of 41 inches. Substituting 41 inches for $s$ in this equation yields $V = 41^3$ cubic inches, or $V = 68,921$ cubic inches. Therefore, the volume of the cube is 68,921 cubic inches.\n\nChoice A is incorrect. This is the perimeter, in inches, of the cube.\n\nChoice B is incorrect. This is the area, in square inches, of a face of the cube.\n\nChoice C is incorrect. This is the surface area, in square inches, of the cube.$EXPL$ WHERE id = 'e336a1d2' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{15}{2}$. The area, $A$, of a triangle is given by the formula $A = \frac{1}{2}bh$, where $b$ is the length of the base of the triangle and $h$ is the height of the triangle. In the right triangle shown, the length of the base of the triangle is 5 inches, and the height is 3 inches. It follows that $b = 5$ and $h = 3$. Substituting 5 for $b$ and 3 for $h$ in the formula $A = \frac{1}{2}bh$ yields $A = \frac{1}{2}(5)(3)$, which is equivalent to $A = \frac{1}{2}(15)$, or $A = \frac{15}{2}$. Therefore, the area of the triangle, in square inches, is $\frac{15}{2}$. Note that 15/2 and 7.5 are examples of ways to enter a correct answer.$EXPL$ WHERE id = 'a4ed5285' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $29$. The volume, $V$, of a right circular cylinder is given by the formula $V = \pi r^2 h$, where $r$ is the radius of the base of the cylinder and $h$ is the height of the cylinder. Since the base of the cylinder is a circle with radius $r$, the area of the base of the cylinder is $\pi r^2$. It's given that a right circular cylinder has a volume of 377 cubic centimeters; therefore, $V = 377$. It's also given that the area of the base of the cylinder is 13 square centimeters; therefore, $\pi r^2 = 13$. Substituting 377 for $V$ and 13 for $\pi r^2$ in the formula $V = \pi r^2 h$ yields $377 = 13h$. Dividing both sides of this equation by 13 yields $29 = h$. Therefore, the height of the cylinder, in centimeters, is $29$.$EXPL$ WHERE id = '3b931fb0' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is 360. The volume of a right rectangular prism is calculated by multiplying its dimensions: length, width, and height. Multiplying the values given for these dimensions yields a volume of $(4)(9)(10) = 360$ cubic centimeters.$EXPL$ WHERE id = 'ec5d4823' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that the three points shown define a circle, so the center of that circle is an equal distance from each of the three points. The point $(7, 8)$ is halfway between the points $(7, 5)$ and $(7, 11)$ and is a distance of $3$ units from each of those two points. The point $(7, 8)$ is also a distance of $3$ units from $(4, 8)$. Because the point $(7, 8)$ is the same distance from all three given points, it must be the center of the circle. The radius of a circle is the distance from the center to any point on the circle. Since that distance is $3$, it follows that the radius of the circle is $3$. The circumference of a circle with radius $r$ is equal to $2\pi r$. It follows that the circumference of the circle is $2(\pi)(3)$, or $6\pi$. It's given that the circumference of the circle is $k\pi$. Therefore, the value of $k$ is $6$.

Choice A is incorrect. This is the radius of the circle, not the value of $k$ in the expression $k\pi$.

Choice C is incorrect. This is the $x$-coordinate of the center of the circle, not the value of $k$ in the expression $k\pi$.

Choice D is incorrect. This is the value of $k$ for which $k\pi$ represents the area of the circle, in square units, not the circumference of the circle, in units.$EXPL$ WHERE id = '096c7ef5' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The area, $A$, of a circle is given by the formula $A = \pi r^2$, where $r$ is the radius of the circle. It's given that the circle has a radius of $43$ meters. Substituting $43$ for $r$ in the formula $A = \pi r^2$ yields $A = \pi(43)^2$, or $A = 1,849\pi$. Therefore, the area, in square meters, of the circle is $1,849\pi$.

Choice A is incorrect. This is the area, in square meters, of a circle with a radius of $\sqrt{\frac{43}{2}}$ meters.

Choice B is incorrect. This is the area, in square meters, of a circle with a radius of $\sqrt{43}$ meters.

Choice C is incorrect. This is the circumference, in meters, of the circle.$EXPL$ WHERE id = 'e86f0651' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The perimeter, $P$, of a square can be found using the formula $P = 4s$, where $s$ is the length of each side of the square. It's given that square X has a side length of $12$ centimeters. Substituting $12$ for $s$ in the formula for the perimeter of a square yields $P = 4(12)$, or $P = 48$. Therefore, the perimeter of square X is $48$ centimeters. It's also given that the perimeter of square Y is $2$ times the perimeter of square X. Therefore, the perimeter of square Y is $2(48)$, or $96$, centimeters. Substituting $96$ for $P$ in the formula $P = 4s$ gives $96 = 4s$. Dividing both sides of this equation by $4$ gives $24 = s$. Therefore, the length of one side of square Y is $24$ centimeters.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '1f0b582e' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The area $A$ of a circle with radius $r$ is given by the formula $A = \pi r^2$. Thus, a circle with radius $2$ has area $\pi(2^2)$, which can be rewritten as $4\pi$. The area of a square with side length $s$ is given by the formula $A = s^2$. Thus, if a square has the same area as a circle with radius $2$, then $s^2 = 4\pi$. Since the side length of a square must be a positive number, taking the square root of both sides of $s^2 = 4\pi$ gives $s = \sqrt{4\pi}$. Using the properties of square roots, $\sqrt{4\pi}$ can be rewritten as $(\sqrt{4})(\sqrt{\pi})$, which is equivalent to $2\sqrt{\pi}$. Therefore, $s = 2\sqrt{\pi}$.

Choice A is incorrect. The side length of the square isn't equal to the radius of the circle. Choices B and D are incorrect and may result from incorrectly simplifying the expression $\sqrt{4\pi}$.$EXPL$ WHERE id = '5afbdc8e' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The volume of a right circular cylinder with a radius of $r$ is the product of the area of the base, $\pi r^2$, and the height, $h$. The volume of the right circular cylinder described is $45\pi$ and its height is $5$. If the radius is $r$, it follows that $45\pi = \pi(r)^2(5)$. Dividing both sides of this equation by $5\pi$ yields $9 = r^2$. Taking the square root of both sides yields $r = 3$ or $r = -3$. Since $r$ represents the radius, the value must be positive. Therefore, the radius is $3$.

Choice B is incorrect and may result from finding that the square of the radius is $9$, but then from dividing $9$ by $2$, rather than taking the square root of $9$. Choice C is incorrect. This represents the square of the radius. Choice D is incorrect and may result from solving the equation $45\pi = \pi(r)^2(5)$ for $r^2$, not $r$, by dividing by $\pi$ on both sides and then by subtracting, not dividing, $5$ from both sides.$EXPL$ WHERE id = 'f67e4efc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $4,205$. The exterior surface area of a figure is the sum of the areas of all its faces. It's given that the box does not have a lid and that each side of the box is in the shape of a square. Therefore, the box consists of $5$ congruent square faces. It's also given that the length of each edge is $29$ inches. Let $s$ represent the length of an edge of a square. It follows that the area of a square is equal to $s^2$. Therefore, the area of each of the $5$ square faces is equal to $29^2$, or $841$, square inches. Since the box consists of $5$ congruent square faces, it follows that the sum of the areas of all its faces, or the exterior surface area of this box without a lid, is $5(841)$, or $4,205$, square inches.$EXPL$ WHERE id = '4b7bb316' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is 5. It's given that in the $xy$-plane, the graph of the equation $(x - 3)^2 + (y - 5)^2 = 9$ is a circle. It's also given that the point $(6, c)$, where $c$ is a constant, lies on this circle. It follows that the ordered pair $(6, c)$ makes the equation $(x - 3)^2 + (y - 5)^2 = 9$ true. Substituting $6$ for $x$ and $c$ for $y$ in this equation yields $(6 - 3)^2 + (c - 5)^2 = 9$, or $9 + (c - 5)^2 = 9$. Subtracting $9$ from each side of this equation yields $(c - 5)^2 = 0$. It follows that the value of $c$ is $5$.$EXPL$ WHERE id = 'b96ff36e' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. A circle in the $xy$-plane can be represented by an equation of the form $(x - h)^2 + (y - k)^2 = r^2$, where $(h, k)$ is the center of the circle and $r$ is the length of a radius of the circle. It's given that the circle has its center at $(-4, 5)$. Therefore, $h = -4$ and $k = 5$. Substituting $-4$ for $h$ and $5$ for $k$ in the equation $(x - h)^2 + (y - k)^2 = r^2$ yields $(x - (-4))^2 + (y - 5)^2 = r^2$, or $(x + 4)^2 + (y - 5)^2 = r^2$. It's also given that the point $(-8, 8)$ lies on the circle. Substituting $-8$ for $x$ and $8$ for $y$ in the equation $(x + 4)^2 + (y - 5)^2 = r^2$ yields $(-8 + 4)^2 + (8 - 5)^2 = r^2$, or $(-4)^2 + (3)^2 = r^2$, which is equivalent to $16 + 9 = r^2$, or $25 = r^2$. Substituting $25$ for $r^2$ in the equation $(x + 4)^2 + (y - 5)^2 = r^2$ yields $(x + 4)^2 + (y - 5)^2 = 25$. Thus, the equation $(x + 4)^2 + (y - 5)^2 = 25$ represents the circle.

Choice A is incorrect. The circle represented by this equation has its center at $(4, -5)$, not $(-4, 5)$, and the point $(-8, 8)$ doesn't lie on the circle.

Choice B is incorrect. The point $(-8, 8)$ doesn't lie on the circle represented by this equation.

Choice C is incorrect. The circle represented by this equation has its center at $(4, -5)$, not $(-4, 5)$, and the point $(-8, 8)$ doesn't lie on the circle.$EXPL$ WHERE id = '82c8325f' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Since $\overline{PR}$ and $\overline{QS}$ are diameters of the circle shown, $\overline{OS}$, $\overline{OR}$, $\overline{OP}$, and $\overline{OQ}$ are radii of the circle and are therefore congruent. Since $\angle SOP$ and $\angle ROQ$ are vertical angles, they are congruent. Therefore, arc $PS$ and arc $QR$ are formed by congruent radii and have the same angle measure, so they are congruent arcs. Similarly, $\angle SOR$ and $\angle POQ$ are vertical angles, so they are congruent. Therefore, arc $SR$ and arc $PQ$ are formed by congruent radii and have the same angle measure, so they are congruent arcs. Let $x$ represent the length of arc $SR$. Since arc $SR$ and arc $PQ$ are congruent arcs, the length of arc $PQ$ can also be represented by $x$. It's given that the length of arc $PS$ is twice the length of arc $PQ$. Therefore, the length of arc $PS$ can be represented by the expression $2x$. Since arc $PS$ and arc $QR$ are congruent arcs, the length of arc $QR$ can also be represented by $2x$. This gives the expression $x + x + 2x + 2x$. Since it's given that the circumference is $144\pi$, the expression $x + x + 2x + 2x$ is equal to $144\pi$. Thus $x + x + 2x + 2x = 144\pi$, or $6x = 144\pi$. Dividing both sides of this equation by $6$ yields $x = 24\pi$. Therefore, the length of arc $QR$ is $2(24\pi)$, or $48\pi$.

Choice A is incorrect. This is the length of arc $PQ$, not arc $QR$.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '0815a5af' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Because points $T$, $O$, and $P$ all lie on the $x$-axis, they form a line. Since the angles on a line add up to $180^\circ$, and it's given that angles $POQ$ and $ROT$ each measure $30^\circ$, it follows that the measure of angle $QOR$ is $180^\circ - 30^\circ - 30^\circ = 120^\circ$. Since the arc of a complete circle is $360^\circ$ or $2\pi$ radians, a proportion can be set up to convert the measure of angle $QOR$ from degrees to radians: $\frac{360 \text{ degrees}}{2\pi \text{ radians}} = \frac{120 \text{ degrees}}{x \text{ radians}}$, where $x$ is the radian measure of angle $QOR$. Multiplying each side of the proportion by $2\pi x$ gives $360x = 240\pi$. Solving for $x$ gives $\frac{240}{360}\pi$, or $\frac{2}{3}\pi$.

Choice A is incorrect and may result from subtracting only angle $POQ$ from $180^\circ$ to get a value of $150^\circ$ and then finding the radian measure equivalent to that value. Choice B is incorrect and may result from a calculation error. Choice D is incorrect and may result from calculating the sum of the angle measures, in radians, of angles $POQ$ and $ROT$.$EXPL$ WHERE id = '95ba2d09' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. An equation of a circle is $(x - h)^2 + (y - k)^2 = r^2$, where the center of the circle is $(h, k)$ and the radius is $r$. It's given that the center of this circle is $(-8, 6)$ and the radius is $5$. Substituting these values into the equation gives $(x - (-8))^2 + (y - 6)^2 = 5^2$, or $(x + 8)^2 + (y - 6)^2 = 25$.

Choice A is incorrect. This is an equation of a circle that has center $(8, -6)$.

Choice C is incorrect. This is an equation of a circle that has center $(8, -6)$ and radius $\sqrt{5}$.

Choice D is incorrect. This is an equation of a circle that has radius $\sqrt{5}$.$EXPL$ WHERE id = '856372ca' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The measure of an angle, in radians, can be found by multiplying its measure, in degrees, by $\frac{\pi}{180}$. It's given that the measure of angle $Z$ is $60^\circ$. It follows that the measure, in radians, of angle $Z$ is $60\left(\frac{\pi}{180}\right)$, or $\frac{1}{3}\pi$.

Choice A is incorrect. This is the measure, in radians, of an angle whose measure is $30^\circ$, not $60^\circ$.

Choice C is incorrect. This is the measure, in radians, of an angle whose measure is $120^\circ$, not $60^\circ$.

Choice D is incorrect. This is the measure, in radians, of an angle whose measure is $180^\circ$, not $60^\circ$.$EXPL$ WHERE id = '2d521ca9' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that the measure of angle $R$ is $\frac{2\pi}{3}$ radians, and the measure of angle $T$ is $\frac{5\pi}{12}$ radians greater than the measure of angle $R$. Therefore, the measure of angle $T$ is equal to $\frac{2\pi}{3} + \frac{5\pi}{12}$ radians. Multiplying $\frac{2\pi}{3}$ by $\frac{4}{4}$ to get a common denominator with $\frac{5\pi}{12}$ yields $\frac{8\pi}{12}$. Therefore, $\frac{2\pi}{3} + \frac{5\pi}{12}$ is equivalent to $\frac{8\pi}{12} + \frac{5\pi}{12}$, or $\frac{13\pi}{12}$. Therefore, the measure of angle $T$ is $\frac{13\pi}{12}$ radians. The measure of angle $T$, in degrees, can be found by multiplying its measure, in radians, by $\frac{180}{\pi}$. This yields $\frac{13\pi}{12} \times \frac{180}{\pi}$, which is equivalent to $195$ degrees. Therefore, the measure of angle $T$ is $195$ degrees.

Choice A is incorrect. This is the number of degrees that the measure of angle $T$ is greater than the measure of angle $R$.

Choice B is incorrect. This is the measure of angle $R$, in degrees.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'f1c1e971' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $192$. The measure of an angle, in degrees, can be found by multiplying its measure, in radians, by $\frac{180 \text{ degrees}}{\pi \text{ radians}}$. Multiplying the given angle measure, $\frac{16\pi}{15}$ radians, by $\frac{180 \text{ degrees}}{\pi \text{ radians}}$ yields $\left(\frac{16\pi}{15} \text{ radians}\right)\left(\frac{180 \text{ degrees}}{\pi \text{ radians}}\right)$, which simplifies to $192$ degrees.$EXPL$ WHERE id = 'a0cacec1' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that in the $xy$-plane, the graph of $x^2 + 58x + y^2 = 0$ is a circle. The equation of a circle in the $xy$-plane can be written as $(x - h)^2 + (y - k)^2 = r^2$, where the coordinates of the center of the circle are $(h, k)$ and the radius of the circle is $r$. By completing the square, the equation $x^2 + 58x + y^2 = 0$ can be rewritten as $\left(x^2 + 58x + \left(\frac{58}{2}\right)^2\right) + y^2 = 0 + \left(\frac{58}{2}\right)^2$, or $(x^2 + 58x + 841) + y^2 = 841$. This equation is equivalent to $(x + 29)^2 + y^2 = 841$, or $(x - (-29))^2 + (y - 0)^2 = 841$. Therefore, $h$ is $-29$ and $k$ is $0$, and the coordinates $(x, y)$ of the center of the circle are $(-29, 0)$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'ee540927' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $81$. The measure of an angle, in degrees, can be found by multiplying its measure, in radians, by $\frac{180 \text{ degrees}}{\pi \text{ radians}}$. Multiplying the given angle measure, $\frac{9\pi}{20}$ radians, by $\frac{180 \text{ degrees}}{\pi \text{ radians}}$ yields $\left(\frac{9\pi}{20} \text{ radians}\right)\left(\frac{180 \text{ degrees}}{\pi \text{ radians}}\right)$, which is equivalent to $81$ degrees.$EXPL$ WHERE id = '74d8b897' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The equation of a circle in the $xy$-plane can be written as $(x - h)^2 + (y - k)^2 = r^2$, where the center of the circle is $(h, k)$ and the radius of the circle is $r$. It's given that the circle in the $xy$-plane is defined by the equation $(x - 1)^2 + (y + 7)^2 = 1$. This equation can be written as $(x - 1)^2 + (y - (-7))^2 = 1$. For this equation, it follows that $h = 1$ and $k = -7$. Therefore, the center of the circle in the $xy$-plane defined by the given equation is $(1, -7)$.

Choice A is incorrect. This is the center of the circle in the $xy$-plane that is defined by the equation $(x + 1)^2 + (y + 7)^2 = 1$, not $(x - 1)^2 + (y + 7)^2 = 1$.

Choice B is incorrect. This is the center of the circle in the $xy$-plane that is defined by the equation $(x + 1)^2 + (y - 7)^2 = 1$, not $(x - 1)^2 + (y + 7)^2 = 1$.

Choice D is incorrect. This is the center of the circle in the $xy$-plane that is defined by the equation $(x - 1)^2 + (y - 7)^2 = 1$, not $(x - 1)^2 + (y + 7)^2 = 1$.$EXPL$ WHERE id = 'fc8aa563' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Since the endpoints of minor arc $MN$ and major arc $MPN$ are the same, and the arcs together form a full circle, the sum of the lengths of these two arcs is equal to the circumference of the circle. It's given that the length of minor arc $MN$ is $39$ centimeters and the length of major arc $MPN$ is $195$ centimeters. Therefore, the circumference of the circle, in centimeters, is $39 + 195$, or $234$.

Choice A is incorrect. This is the length, in centimeters, of minor arc $MN$, not the circumference, in centimeters, of the circle.

Choice B is incorrect. This is the difference of the lengths of major arc $MPN$ and minor arc $MN$, in centimeters.

Choice C is incorrect. This is the length, in centimeters, of major arc $MPN$, not the circumference, in centimeters, of the circle.$EXPL$ WHERE id = '800e71b8' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $4$. There are $\pi$ radians in a $180^\circ$ angle. An angle measure of $720^\circ$ is $4$ times greater than an angle measure of $180^\circ$. Therefore, the number of radians in a $720^\circ$ angle is $4\pi$.$EXPL$ WHERE id = '8e7689e0' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. For a circle in the $xy$-plane that has the equation $(x - h)^2 + (y - k)^2 = r^2$, where $h$, $k$, and $r$ are constants, $(h, k)$ is the center of the circle and the positive value of $r$ is the radius of the circle. In the given equation, $h = 13$ and $r^2 = 64$. Taking the square root of each side of $r^2 = 64$ yields $r = \pm 8$. Therefore, the center of the circle is at $(13, k)$ and the radius is $8$.

Choice B is incorrect. This gives the center and radius of a circle with equation $(x - k)^2 + (y - 13)^2 = 64$, not $(x - 13)^2 + (y - k)^2 = 64$.

Choice C is incorrect. This gives the center and radius of a circle with equation $(x - k)^2 + (y - 13)^2 = 4,096$, not $(x - 13)^2 + (y - k)^2 = 64$.

Choice D is incorrect. This gives the center and radius of a circle with equation $(x - 13)^2 + (y - k)^2 = 4,096$, not $(x - 13)^2 + (y - k)^2 = 64$.$EXPL$ WHERE id = 'aa2d36fe' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Expanding all terms yields $(x - 11y)(2x - 3y) - 12y(-2x + 3y)$, which is equivalent to $2x^2 - 22xy - 3xy + 33y^2 + 24xy - 36y^2$. Combining like terms gives $2x^2 - xy - 3y^2$.

Choice A is incorrect and may be the result of using the sums of the coefficients of the existing x and y terms as the coefficients of the x and y terms in the new expressions. Choice C is incorrect and may be the result of incorrectly combining like terms. Choice D is incorrect and may be the result of using the incorrect sign in front of the $12y$ term.$EXPL$ WHERE id = 'c602140f' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. For positive values of $a$ and $b$, $a^m b^m = (ab)^m$, $\sqrt[n]{a} = (a)^{\frac{1}{n}}$, and $(a^j)^k = a^{jk}$. Therefore, the given expression, $\sqrt[7]{x^9 y^9}$, can be rewritten as $\sqrt[7]{(xy)^9}$. This expression is equivalent to $\left((xy)^9\right)^{\frac{1}{7}}$, which can be rewritten as $(xy)^{9 \cdot \frac{1}{7}}$, or $(xy)^{\frac{9}{7}}$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '4eaf0a3a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is 9. The given expression can be rewritten as $(5x^3 - 3) + (-1)(-4x^3 + 8)$. By applying the distributive property, this expression can be rewritten as $5x^3 - 3 + 4x^3 + (-8)$, which is equivalent to $(5x^3 + 4x^3) + (-3 + (-8))$. Adding like terms in this expression yields $9x^3 - 11$. Since it's given that $(5x^3 - 3) - (-4x^3 + 8)$ is equivalent to $bx^3 - 11$, it follows that $9x^3 - 11$ is equivalent to $bx^3 - 11$. Therefore, the coefficients of $x^3$ in these two expressions must be equivalent, and the value of $b$ must be $9$.$EXPL$ WHERE id = '1dd13816' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The given expression can also be written as $(x^2 + 8x + 16)^{\frac{1}{4}}$. The trinomial $x^2 + 8x + 16$ can be rewritten in factored form as $(x + 4)^2$. Thus, the entire expression can be rewritten as $((x + 4)^2)^{\frac{1}{4}}$. Simplifying the exponents yields $(x + 4)^{\frac{1}{2}}$.

Choices A, B, and C are incorrect and may result from errors made when simplifying the exponents in the expression $((x + 4)^2)^{\frac{1}{4}}$.$EXPL$ WHERE id = '0b3d25c5' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Using the distributive property, the given expression can be rewritten as $4x^3 - 5x^2 + 3 - 6x^3 - 2x^2 + x$. Combining like terms, this expression can be rewritten as $(4 - 6)x^3 + (-5 - 2)x^2 + x + 3$, which is equivalent to $-2x^3 - 7x^2 + x + 3$.

Choices A, C, and D are incorrect and may result from an error when applying the distributive property or an error when combining like terms.$EXPL$ WHERE id = '8838a672' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. By distributing the minus sign through the expression $\left(\frac{2}{3}x - 5\right)$, the given expression can be rewritten as $\left(\frac{1}{2}x + 3\right) - \frac{2}{3}x + 5$, which is equivalent to $\frac{1}{2}x - \frac{2}{3}x + 3 + 5$. Combining like terms gives $\left(\frac{1}{2} - \frac{2}{3}\right)x + (3 + 5)$, or $-\frac{1}{6}x + 8$.

Choice B is incorrect and may be the result of failing to distribute the minus sign appropriately through the second term and simplifying the expression $\frac{1}{2}x + 3 - \frac{2}{3}x - 5$. Choice C is incorrect and may be the result of multiplying the expressions $\left(\frac{1}{2}x + 3\right)$ and $\left(-\frac{2}{3}x + 5\right)$. Choice D is incorrect and may be the result of multiplying the expressions $\left(\frac{1}{2}x + 3\right)$ and $\left(-\frac{2}{3}x - 5\right)$.$EXPL$ WHERE id = 'b47419f4' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Multiplying the given functions $f$ and $g$ yields $f(x) \cdot g(x) = (x^2 + bx)(9x^2 - 27x)$. Applying the distributive property to the right-hand side of this equation yields $f(x) \cdot g(x) = (x^2)(9x^2 - 27x) + (bx)(9x^2 - 27x)$. Applying the distributive property once again to the right-hand side of this equation yields $f(x) \cdot g(x) = (x^2)(9x^2) - (x^2)(27x) + (bx)(9x^2) - (bx)(27x)$, which is equivalent to $f(x) \cdot g(x) = 9x^4 - 27x^3 + 9bx^3 - 27bx^2$. Factoring out $x^3$ from the second and third terms yields $f(x) \cdot g(x) = 9x^4 + (-27 + 9b)x^3 - 27bx^2$. Since the left-hand sides of $f(x) \cdot g(x) = 9x^4 + (-27 + 9b)x^3 - 27bx^2$ and $f(x) \cdot g(x) = 9x^4 - 26x^3 - 3x^2$ are equal, it follows that $(-27 + 9b)x^3 = -26x^3$, or $-27 + 9b = -26$, and $-27bx^2 = -3x^2$, or $-27b = -3$. Adding $27$ to each side of $-27 + 9b = -26$ yields $9b = 1$. Dividing each side of this equation by $9$ yields $b = \frac{1}{9}$. Similarly, dividing each side of $-27b = -3$ by $-27$ yields $b = \frac{1}{9}$. Therefore, the value of $b$ is $\frac{1}{9}$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '26e83bbc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Distributing the negative sign to the terms in the second parentheses yields $(2x + 3) - x + 7$. This expression can be rewritten as $2x - x + 3 + 7$. Combining like terms results in $x + 10$.

Choice A is incorrect and may result from not distributing the negative sign to the $7$. Choice B is incorrect and may result from adding $(x - 7)$ to $2x + 3$ instead of subtracting $(x - 7)$. Choice D is incorrect and may result from adding the product of $2x$ and $x$ to the product of $3$ and $7$.$EXPL$ WHERE id = '7348f046' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Multiplying $(1 - p)$ by each term of the polynomial within the second pair of parentheses gives $(1 - p)1 = 1 - p$; $(1 - p)p = p - p^2$; $(1 - p)p^2 = p^2 - p^3$; $(1 - p)p^3 = p^3 - p^4$; $(1 - p)p^4 = p^4 - p^5$; $(1 - p)p^5 = p^5 - p^6$; and $(1 - p)p^6 = p^6 - p^7$. Adding these seven expressions together and combining like terms gives $1 + (p - p) + (p^2 - p^2) + (p^3 - p^3) + (p^4 - p^4) + (p^5 - p^5) + (p^6 - p^6) - p^7$, which can be simplified to $1 - p^7$.

Choices A, C, and D are incorrect and may result from incorrectly identifying the highest power of $p$ in the expressions or incorrectly combining like terms.$EXPL$ WHERE id = '3e9cc0c2' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The product of $\left(x^{-6}y^3z^5\right)$ and $\left(x^4z^5 + y^8z^{-7}\right)$ can be represented by the expression $\left(x^{-6}y^3z^5\right)\left(x^4z^5 + y^8z^{-7}\right)$. Applying the distributive property to this expression yields $\left(x^{-6}y^3z^5\right)\left(x^4z^5\right) + \left(x^{-6}y^3z^5\right)\left(y^8z^{-7}\right)$, or $x^{-6}x^4y^3z^5z^5 + x^{-6}y^3y^8z^5z^{-7}$. This expression is equivalent to $x^{-6+4}y^{3}z^{5+5} + x^{-6}y^{3+8}z^{5-7}$, or $x^{-2}y^3z^{10} + x^{-6}y^{11}z^{-2}$.

Choices A, B, and C are incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'd9137a84' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is 4. It's given that $2x^2 + 5x - 12$ can be rewritten as $(2x - 3)(x + k)$; it follows that $(2x - 3)(x + k) = 2x^2 + 5x - 12$. Expanding the left-hand side of this equation yields $2x^2 + 2kx - 3x - 3k = 2x^2 + 5x - 12$. Subtracting $2x^2$ from both sides of this equation yields $2kx - 3x - 3k = 5x - 12$. Using properties of equality, $2kx - 3x = 5x$ and $-3k = -12$. Either equation can be solved for $k$. Dividing both sides of $-3k = -12$ by $-3$ yields $k = 4$. The equation $2kx - 3x = 5x$ can be rewritten as $x(2k - 3) = 5x$. It follows that $2k - 3 = 5$. Solving this equation for $k$ also yields $k = 4$. Therefore, the value of $k$ is $4$.$EXPL$ WHERE id = '16de54c7' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Adding the two expressions yields $3x^4 + 2x^3 + 4x^4 + 7x^3$. Because the pair of terms $3x^4$ and $4x^4$ and the pair of terms $2x^3$ and $7x^3$ each contain the same variable raised to the same power, they are like terms and can be combined as $7x^4$ and $9x^3$, respectively. The sum of the given expressions therefore simplifies to $7x^4 + 9x^3$.

Choice A is incorrect and may result from adding the coefficients and the exponents in the given expressions. Choice B is incorrect and may result from adding the exponents as well as the coefficients of the like terms in the given expressions. Choice C is incorrect and may result from multiplying, rather than adding, the coefficients of the like terms in the given expressions.$EXPL$ WHERE id = 'c3a72da5' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The given expression is equivalent to $8x^3 + 8 - x^3 - (-2)$, or $8x^3 + 8 - x^3 + 2$. Combining like terms in this expression yields $7x^3 + 10$.

Choice A is incorrect. This expression is equivalent to $(8x^3 + 8) - 2$, not $(8x^3 + 8) - (x^3 - 2)$.

Choice C is incorrect. This expression is equivalent to $(8x^3 + 8) - (-2)$, not $(8x^3 + 8) - (x^3 - 2)$.

Choice D is incorrect. This expression is equivalent to $(8x^3 + 8) - (x^3 + 2)$, not $(8x^3 + 8) - (x^3 - 2)$.$EXPL$ WHERE id = '24016dee' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The expression $(x^2 + 11)^2$ can be written as $(x^2 + 11)(x^2 + 11)$, which is equivalent to $x^2(x^2 + 11) + 11(x^2 + 11)$. Distributing $x^2$ and $11$ to $(x^2 + 11)$ yields $x^4 + 11x^2 + 11x^2 + 121$, or $x^4 + 22x^2 + 121$. The expression $(x - 5)(x + 5)$ is equivalent to $(x - 5)x + (x - 5)5$. Distributing $x$ and $5$ to $(x - 5)$ yields $x^2 - 5x + 5x - 25$, or $x^2 - 25$. Therefore, the expression $(x^2 + 11)^2 + (x - 5)(x + 5)$ is equivalent to $(x^4 + 22x^2 + 121) + (x^2 - 25)$, or $x^4 + 22x^2 + 121 + x^2 - 25$. Combining like terms in this expression yields $x^4 + 23x^2 + 96$.

Choice A is incorrect. Equivalent expressions must be equivalent for any value of $x$. Substituting $0$ for $x$ in this expression yields $-14$, whereas substituting $0$ for $x$ in the given expression yields $96$.

Choice C is incorrect. Equivalent expressions must be equivalent for any value of $x$. Substituting $0$ for $x$ in this expression yields $121$, whereas substituting $0$ for $x$ in the given expression yields $96$.

Choice D is incorrect. Equivalent expressions must be equivalent for any value of $x$. Substituting $0$ for $x$ in this expression yields $146$, whereas substituting $0$ for $x$ in the given expression yields $96$.$EXPL$ WHERE id = '482a445b' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. For positive values of $a$, $\frac{a^m}{a^n} = a^{(m-n)}$, where $m$ and $n$ are integers. Since it's given that $h > 0$ and $q > 0$, this property can be applied to rewrite the given expression as $\left(h^{(15-5)}\right)\left(q^{(7-21)}\right)$, which is equivalent to $h^{10}q^{-14}$. For positive values of $a$, $a^{-n} = \frac{1}{a^n}$. This property can be applied to rewrite the expression $h^{10}q^{-14}$ as $\left(h^{10}\right)\left(\frac{1}{q^{14}}\right)$, which is equivalent to $\frac{h^{10}}{q^{14}}$.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '1be909aa' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{5}{2}$. The expression $\left(\frac{1}{2}x + \frac{3}{2}\right)\left(\frac{3}{2}x + \frac{1}{2}\right)$ can be written in the form $ax^2 + bx + c$, where $a$, $b$, and $c$ are constants, by multiplying out the expression using the distributive property of multiplication over addition. The result is $\left(\frac{1}{2}x\right)\left(\frac{3}{2}x\right) + \left(\frac{1}{2}x\right)\left(\frac{1}{2}\right) + \left(\frac{3}{2}\right)\left(\frac{3}{2}x\right) + \left(\frac{3}{2}\right)\left(\frac{1}{2}\right)$. This expression can be rewritten by multiplying as indicated to give $\frac{3}{4}x^2 + \frac{1}{4}x + \frac{9}{4}x + \frac{3}{4}$, which can be simplified to $\frac{3}{4}x^2 + \frac{10}{4}x + \frac{3}{4}$, or $\frac{3}{4}x^2 + \frac{5}{2}x + \frac{3}{4}$. This is in the form $ax^2 + bx + c$, where the value of $b$ is $\frac{5}{2}$. Note that $\frac{5}{2}$ and $2.5$ are examples of ways to enter a correct answer.$EXPL$ WHERE id = 'a391ed22' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $32$. The sum of the given expressions is $(-2x^2 + x + 31) + (3x^2 + 7x - 8)$. Combining like terms yields $x^2 + 8x + 23$. Based on the form of the given equation, $a = 1$, $b = 8$, and $c = 23$. Therefore, $a + b + c = 32$.

Alternate approach: Because $a + b + c$ is the value of $ax^2 + bx + c$ when $x = 1$, it is possible to first make that substitution into each polynomial before adding them. When $x = 1$, the first polynomial is equal to $-2 + 1 + 31 = 30$ and the second polynomial is equal to $3 + 7 - 8 = 2$. The sum of $30$ and $2$ is $32$.$EXPL$ WHERE id = 'f237ccfc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Since $\frac{12}{12} = 1$, multiplying the exponent of the given expression by $\frac{12}{12}$ yields an equivalent expression: $a^{\left(\frac{11}{12}\right)\left(\frac{12}{12}\right)} = a^{\frac{132}{144}}$. Since $\frac{132}{144} = 132\left(\frac{1}{144}\right)$, the expression $a^{\frac{132}{144}}$ can be rewritten as $a^{(132)\left(\frac{1}{144}\right)}$. Applying properties of exponents, this expression can be rewritten as $\left(a^{132}\right)^{\frac{1}{144}}$. An expression of the form $(m)^{\frac{1}{k}}$, where $m > 0$ and $k > 0$, is equivalent to $\sqrt[k]{m}$. Therefore, $\left(a^{132}\right)^{\frac{1}{144}}$ is equivalent to $\sqrt[144]{a^{132}}$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '42f19012' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Since each term of the given expression has a common factor of $6x^2y^2$, it may be rewritten as $6x^2y^2(x^6) + 6x^2y^2(2)$, or $6x^2y^2(x^6 + 2)$.

Choice A is incorrect. This expression is equivalent to $12x^8y^2$, not $6x^8y^2 + 12x^2y^2$.

Choice B is incorrect. This expression is equivalent to $6x^6y^2$, not $6x^8y^2 + 12x^2y^2$.

Choice D is incorrect. This expression is equivalent to $6x^6y^2 + 12x^2y^2$, not $6x^8y^2 + 12x^2y^2$.$EXPL$ WHERE id = '26eb61c1' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. Applying the distributive property, the given expression can be written as $7x^3 + 7x - 6x^3 + 3x$. Grouping like terms in this expression yields $(7x^3 - 6x^3) + (7x + 3x)$. Combining like terms in this expression yields $x^3 + 10x$.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '5805e747' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. Since the given expressions are equivalent and the numerator of the second expression is $\frac{1}{6}$ of the numerator of the first expression, the denominator of the second expression must also be $\frac{1}{6}$ of the denominator of the first expression. By the distributive property, $\frac{1}{6}(6x + 42)$ is equivalent to $\frac{1}{6}(6x) + \frac{1}{6}(42)$, or $x + 7$. Therefore, the value of $b$ is $7$.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '6d04c89d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The given quadratic expression is in standard form, and each answer choice is in vertex form. Completing the square converts the expression from standard form to vertex form. The first step is to rewrite the expression as follows: $x^2 + 6x + 4 = x^2 + 6x + 9 + 4 - 9$. The first three terms of the revised expression can be rewritten as a perfect square as follows: $x^2 + 6x + 9 + 4 - 9 = (x + 3)^2 + 4 - 9$. Combining the constant terms gives $(x + 3)^2 - 5$.

Choice A is incorrect. Squaring the binomial and simplifying the expression in choice A gives $x^2 + 6x + 9 + 5$. Combining like terms gives $x^2 + 6x + 14$, not $x^2 + 6x + 4$.

Choice C is incorrect. Squaring the binomial and simplifying the expression in choice C gives $x^2 - 6x + 9 + 5$. Combining like terms gives $x^2 - 6x + 14$, not $x^2 + 6x + 4$.

Choice D is incorrect. Squaring the binomial and simplifying the expression in choice D gives $x^2 - 6x + 9 - 5$. Combining like terms gives $x^2 - 6x + 4$, not $x^2 + 6x + 4$.$EXPL$ WHERE id = 'a1bf1c4e' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Taking the square root of an exponential expression halves the exponent, so $\frac{\sqrt{16x^4y^8}}{x^3} = \frac{4x^2y^4}{x^3}$, which further reduces to $\frac{4y^4}{x}$. This can be rewritten as $4x^{-1}y^4$.

Choice A is incorrect and may result from neglecting the denominator of the given expression and from incorrectly calculating the square root of 16. Choice B is incorrect and may result from rewriting $\frac{1}{x}$ as $x^1$ rather than $x^{-1}$. Choice C is incorrect and may result from taking the square root of the variables in the numerator twice instead of once.$EXPL$ WHERE id = '463eec13' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that $x^2 = a + b$ and $y^2 = a + c$. Using the distributive property, the expression $(x^2 - y^2)^2$ can be rewritten as $(x^2)^2 - 2x^2y^2 + (y^2)^2$. Substituting $a + b$ and $a + c$ for $x^2$ and $y^2$, respectively, in this expression yields $(a + b)^2 - 2((a + b)(a + c)) + (a + c)^2$. Expanding this expression yields $(a^2 + 2ab + b^2) - (2a^2 + 2bc + 2ac + 2ab) + (a^2 + 2ac + c^2)$. Combining like terms, this expression can be rewritten as $b^2 - 2bc + c^2$.

Choices A, C, and D are incorrect and may result from an error in using the distributive property, substituting, or combining like terms.$EXPL$ WHERE id = 'a255ae72' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Applying the distributive property to the given expression yields $d(8d^2 - 3) - 6(8d^2 - 3)$. Applying the distributive property once again to this expression yields $(d)(8d^2) + (d)(-3) + (-6)(8d^2) + (-6)(-3)$, or $8d^3 + (-3d) + (-48d^2) + 18$. This expression can be rewritten as $8d^3 - 48d^2 - 3d + 18$. Thus, $(d - 6)(8d^2 - 3)$ is equivalent to $8d^3 - 48d^2 - 3d + 18$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '5b6af6b1' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. One of the properties of radicals is $\sqrt[n]{ab} = \sqrt[n]{a} \cdot \sqrt[n]{b}$. Thus, the given expression can be rewritten as $\sqrt[3]{x^3} \cdot \sqrt[3]{y^6}$. Simplifying by taking the cube root of each part gives $x^1 \cdot y^2$, or $xy^2$.

Choices A, C, and D are incorrect and may be the result of incorrect application of the properties of exponents and radicals.$EXPL$ WHERE id = 'a520ba07' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that $g(x) = \frac{3}{5}x + \frac{7}{6}$ and $h(x) = 6x - 5$. Substituting $\frac{3}{5}x + \frac{7}{6}$ for $g(x)$ and $6x - 5$ for $h(x)$ in the expression $g(x) \cdot h(x)$ yields $\left(\frac{3}{5}x + \frac{7}{6}\right)(6x - 5)$. This expression can be rewritten as $\frac{3}{5}x(6x - 5) + \frac{7}{6}(6x - 5)$, or $\frac{18x^2}{5} - 3x + 7x - \frac{35}{6}$, which is equivalent to $\frac{18x^2}{5} + 4x - \frac{35}{6}$.

Choice A is incorrect. This expression is equivalent to $\frac{3}{5}x(6x) + \frac{7}{6}(-5)$, not $\left(\frac{3}{5}x + \frac{7}{6}\right)(6x - 5)$.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect. This expression is equivalent to $\left(\frac{3}{5}x - \frac{7}{6}\right)(6x + 5)$, not $\left(\frac{3}{5}x + \frac{7}{6}\right)(6x - 5)$.$EXPL$ WHERE id = 'fde6f3bb' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The first expression $(1.5x - 2.4)^2$ can be rewritten as $(1.5x - 2.4)(1.5x - 2.4)$. Applying the distributive property to this product yields $(2.25x^2 - 3.6x - 3.6x + 5.76) - (5.2x^2 - 6.4)$. This difference can be rewritten as $(2.25x^2 - 3.6x - 3.6x + 5.76) + (-1)(5.2x^2 - 6.4)$. Distributing the factor of $-1$ through the second expression yields $2.25x^2 - 3.6x - 3.6x + 5.76 - 5.2x^2 + 6.4$. Regrouping like terms, the expression becomes $(2.25x^2 - 5.2x^2) + (-3.6x - 3.6x) + (5.76 + 6.4)$. Combining like terms yields $-2.95x^2 - 7.2x + 12.16$.

Choices A, B, and D are incorrect and likely result from errors made when applying the distributive property or combining the resulting like terms.$EXPL$ WHERE id = 'cc776a04' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $6$. Applying the distributive property to the expression $ry^4(15y - 9)$ yields $15ry^5 - 9ry^4$. Since $90y^5 - 54y^4$ is equivalent to $ry^4(15y - 9)$, it follows that $90y^5 - 54y^4$ is also equivalent to $15ry^5 - 9ry^4$. Since these expressions are equivalent, it follows that corresponding coefficients are equivalent. Therefore, $90 = 15r$ and $-54 = -9r$. Solving either of these equations for $r$ will yield the value of $r$. Dividing both sides of $90 = 15r$ by $15$ yields $6 = r$. Therefore, the value of $r$ is $6$.$EXPL$ WHERE id = 'b4a6ed81' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Since $8x$ is a common factor of each term in the given expression, the expression can be rewritten as $8x(x^9 - x^8 + 11)$.

Choice A is incorrect. This expression is equivalent to $7x^{11} - 7x^{10} + 87x^2$.

Choice B is incorrect. This expression is equivalent to $8^{10}x - 8^9x + 88x$.

Choice C is incorrect. This expression is equivalent to $8x^{11} - 8x^{10} + 88x^2$.$EXPL$ WHERE id = '3206b905' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The expression can be written as a difference of squares $x^2 - y^2$, which can be factored as $(x + y)(x - y)$. Here, $y^2 = 5$, so $y = \sqrt{5}$, and the expression therefore factors as $(x + \sqrt{5})(x - \sqrt{5})$.

Choices A and B are incorrect and may result from misunderstanding how to factor a difference of squares. Choice D is incorrect; $(x + 5)(x - 1)$ can be rewritten as $x^2 + 4x - 5$, which is not equivalent to the original expression.$EXPL$ WHERE id = 'a05bd3a4' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The given expression can be rewritten as $(2x + 5)^2 + (-1)(x - 2) + 2(x + 3)$. Applying the distributive property, the expression $(-1)(x - 2) + 2(x + 3)$ can be rewritten as $-1(x) + (-1)(-2) + 2(x) + 2(3)$, or $-x + 2 + 2x + 6$. Adding like terms yields $x + 8$. Substituting $x + 8$ for $(-1)(x - 2) + 2(x + 3)$ in the given expression yields $(2x + 5)^2 + x + 8$. By the rules of exponents, the expression $(2x + 5)^2$ is equivalent to $(2x + 5)(2x + 5)$. Applying the distributive property, this expression can be rewritten as $2x(2x) + 2x(5) + 5(2x) + 5(5)$, or $4x^2 + 10x + 10x + 25$. Adding like terms gives $4x^2 + 20x + 25$. Substituting $4x^2 + 20x + 25$ for $(2x + 5)^2$ in the rewritten expression yields $4x^2 + 20x + 25 + x + 8$, and adding like terms yields $4x^2 + 21x + 33$.

Choices B, C, and D are incorrect. Choices C and D may result from rewriting the expression $(2x + 5)^2$ as $4x^2 + 25$, instead of as $4x^2 + 20x + 25$. Choices B and C may result from rewriting the expression $-(x - 2)$ as $-x - 2$, instead of $-x + 2$.$EXPL$ WHERE id = '42c71eb5' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The term $x^4$ can be factored as $(x^2)(x^2)$. Factoring $-6$ as $(2)(-3)$ yields values that add to $-1$, the coefficient of $x^2$ in the expression.

Choices A, C, and D are incorrect and may result from finding factors of $-6$ that don't add to the coefficient of $x^2$ in the original expression.$EXPL$ WHERE id = 'ad2ec615' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The given expression has a common factor of $2$ in the denominator, so the expression can be rewritten as $\frac{8x(x-7) - 3(x-7)}{2(x-7)}$. The three terms in this expression have a common factor of $(x - 7)$. Since it's given that $x > 7$, $x$ can't be equal to $7$, which means $(x - 7)$ can't be equal to $0$. Therefore, each term in the expression, $\frac{8x(x-7) - 3(x-7)}{2(x-7)}$, can be divided by $(x - 7)$, which gives $\frac{8x - 3}{2}$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '52931bfa' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that $p = 3x + 4$ and $v = x + 5$. Substituting the values for p and v into the expression $pv - 2p + v$ yields $(3x + 4)(x + 5) - 2(3x + 4) + x + 5$. Multiplying the terms $(3x + 4)(x + 5)$ yields $3x^2 + 4x + 15x + 20$. Using the distributive property to rewrite $-2(3x + 4)$ yields $-6x - 8$. Therefore, the entire expression can be represented as $3x^2 + 4x + 15x + 20 - 6x - 8 + x + 5$. Combining like terms yields $3x^2 + 14x + 17$.

Choice A is incorrect and may result from subtracting, instead of adding, the term $x + 5$. Choice C is incorrect. This is the result of multiplying the terms $(3x + 4)(x + 5)$. Choice D is incorrect and may result from distributing 2, instead of $-2$, to the term $3x + 4$.$EXPL$ WHERE id = 'b8caaf84' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The first and last terms of the polynomial are both squares such that $4a^2 = (2a)^2$ and $25b^2 = (5b)^2$. The second term is twice the product of the square root of the first and last terms: $20ab = 2(2a)(5b)$. Therefore, the polynomial is the square of a binomial such that $4a^2 + 20ab + 25b^2 = (2a + 5b)^2$, and $(2a + 5b)$ is a factor.

Choice A is incorrect and may be the result of incorrectly factoring the polynomial. Choice C is incorrect and may be the result of dividing the second and third terms of the polynomial by their greatest common factor. Choice D is incorrect and may be the result of not factoring the coefficients.$EXPL$ WHERE id = 'dd4ab4c4' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The purpose of surveying a random sample of residents is to approximate the percent of the town residents that are satisfied with the concession stand. The sample doesn’t necessarily get the same result as surveying every resident of the town, nor would another sample necessarily have identical results. Therefore, although it’s possible that either statement I or statement II could prove true by surveying every resident of the town, these statements cannot be proven true solely based on the results of the sample.

Choice B is incorrect because surveying a sample of the town residents may not have the same result as surveying all the town residents. Choices C and D are incorrect because surveying a different sample of residents could yield different results.$EXPL$ WHERE id = '37930b2a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Selecting a sample at random when conducting a survey allows the results to be generalized to the population from which the sample was selected, but not beyond this population. In this situation, the population that the sample was selected from is history professors from the California State Universities. Therefore, the largest population to which the results of the survey can be generalized is all history professors at all California State Universities.

Choices A, B, and D are incorrect. Since the sample was selected at random from history professors from the California State Universities, the results of the survey can’t be generalized to all professors in the United States, all history professors in the United States, or all professors at all California State Universities. All three of these populations may use different texts and therefore may name different publishers.$EXPL$ WHERE id = 'b4f5a7ca' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. Statement I need not be true. The fact that 78% of the 1,000 adults who were surveyed responded that they were satisfied with the air quality in the city does not mean that the exact same percentage of all adults in the city will be satisfied with the air quality in the city. Statement II need not be true because random samples, even when they are of the same size, are not necessarily identical with regard to percentages of people in them who have a certain opinion. Statement III need not be true for the same reason that statement II need not be true: results from different samples can vary. The variation may be even bigger for this sample since it would be selected from a different city. Therefore, none of the statements must be true.

Choices B, C, and D are incorrect because none of the statements must be true.$EXPL$ WHERE id = '642519d7' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is 3,540. According to the table, of 400 voters randomly sampled, the total number of men and women who plan to vote for Candidate A is $202+34=236$. The best estimate of the total number of voters in the town who plan to vote for Candidate A is the fraction of voters in the sample who plan to vote for Candidate A, $\frac{236}{400}$, multiplied by the total voter population of 6000. Therefore, the answer is $\left(\frac{236}{400}\right)(6,000)=3,540$.$EXPL$ WHERE id = '9ee22c16' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that the manager took a random selection of the receipts of 80 customers from a total of 1,500. It's also given that of those 80 receipts, 20 showed that the customer had purchased fruit. This means that an appropriate estimate of the fraction of customers who purchased fruit is $\frac{20}{80}$, or $\frac{1}{4}$. Multiplying this fraction by the total number of customers yields $\left(\frac{1}{4}\right)(1,500)=375$. Therefore, the best estimate for the number of customers who purchased fruit is 375.\n\nChoices A and B are incorrect because an exact number of customers can't be known from taking a random selection. Additionally, choice A may also be the result of a calculation error. Choice C is incorrect and may result from a calculation error.$EXPL$ WHERE id = '89f8d08a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that the estimate for the proportion of the population that has the characteristic is $0.49$ with an associated margin of error of $0.04$. Subtracting the margin of error from the estimate and adding the margin of error to the estimate gives an interval of plausible values for the true proportion of the population that has the characteristic. Therefore, it's plausible that the proportion of the population that has this characteristic is between $0.45$ and $0.53$.\n\nChoice B is incorrect. A value less than $0.45$ is outside the interval of plausible values for the proportion of the population that has the characteristic.\n\nChoice C is incorrect. The value $0.49$ is an estimate for the proportion based on this sample. However, since the margin of error for this estimate is known, the most appropriate conclusion is not that the proportion is exactly one value but instead lies in an interval of plausible values.\n\nChoice D is incorrect. A value greater than $0.53$ is outside the interval of plausible values for the proportion of the population that has the characteristic.$EXPL$ WHERE id = '1e562f24' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that based on a random sample from a population, the estimated mean value for a certain variable for the population is $20.5$, with an associated margin of error of $1$. This means that it is plausible that the actual mean value of the variable for the population is between $20.5-1$ and $20.5+1$. Therefore, the most appropriate conclusion is that it is plausible that the actual mean value of the variable for the population is between $19.5$ and $21.5$.\n\nChoice B is incorrect. The estimated mean value and associated margin of error describe only plausible values, not all the possible values, for the actual mean value of the variable, so this is not an appropriate conclusion.\n\nChoice C is incorrect. The estimated mean value and associated margin of error describe only plausible values for the actual mean value of the variable, not all the possible values of the variable, so this is not an appropriate conclusion.\n\nChoice D is incorrect. Since $20.5$ is the estimated mean value of the variable based on a random sample, the actual mean value of the variable may not be exactly $20.5$. Therefore, this is not an appropriate conclusion.$EXPL$ WHERE id = '4096a482' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that an estimated $35\%$ of people in the population support the legislation, with an associated margin of error of $3\%$. Subtracting and adding the margin of error from the estimate gives an interval of plausible values for the true percentage of people in the population who support the legislation. Therefore, it's plausible that between $32\%$ and $38\%$ of people in this population support the legislation. The corresponding numbers of people represented by these percentages in the population can be calculated by multiplying the total population, $50,000$, by $0.32$ and by $0.38$, which gives $50,000(0.32)=16,000$ and $50,000(0.38)=19,000$, respectively. It follows that any value in the interval $16,000$ to $19,000$ is a plausible value for the total number of people in the population who support the proposed legislation. Of the choices given, only $16,750$ is in this interval.\n\nChoice A is incorrect. This is the number of people in the sample, rather than in the population, who support the legislation.\n\nChoice B is incorrect. This is the number of people in the sample who do not support the legislation.\n\nChoice D is incorrect. This is a plausible value for the total number of people in the population who do not support the proposed legislation.$EXPL$ WHERE id = 'f04d40b2' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It was estimated that $15\%$ of the beads in the bag are red. Since the bag contains $10,000$ beads, it follows that there are an estimated $10,000\times0.15=1,500$ red beads. It's given that the margin of error is $2\%$, or $10,000\times0.02=200$ beads. If the estimate is too high, there could plausibly be $1,500-200=1,300$ red beads. If the estimate is too low, there could plausibly be $1,500+200=1,700$ red beads. Therefore, the most plausible statement of the actual number of red beads in the bag is $1,300<r<1,700$.\n\nChoices A and D are incorrect and may result from misinterpreting the margin of error. It's unlikely that more than $1,700$ beads or fewer than $1,300$ beads in the bag are red. Choice C is incorrect because $200$ is the margin of error for the number of red beads, not the lower bound of the range of red beads.$EXPL$ WHERE id = 'fc46af57' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that, based on the sample, an estimate of $12\%$ of all socks produced by the company in a certain week are defective, with an associated margin of error of $3.62\%$. This estimate, plus or minus the margin of error, gives an interval of plausible values for the actual percent of all socks produced by the company that week that are defective. Subtracting $3.62\%$ from $12\%$ yields $8.38\%$. Adding $3.62\%$ to $12\%$ yields $15.62\%$. Therefore, it is plausible that between $8.38\%$ and $15.62\%$ of all socks produced by the company are defective.\n\nChoice A is incorrect and may result from conceptual errors.\n\nChoice C is incorrect. $12\%$ is the estimated percent of defective socks based on the sample. However, since the margin of error for this estimate is known, the most appropriate conclusion is not that the percent of defective socks is exactly $12\%$ but instead that it lies in an interval of plausible percents.\n\nChoice D is incorrect and may result from conceptual errors.$EXPL$ WHERE id = '9bedc4a0' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that the estimate for the average weight of all boxes of oranges filled by the company in an $8$-hour period is $23.1$ pounds, with an associated margin of error of $0.19$ pounds. It follows that plausible values for this average weight are between $23.1-0.19$ pounds and $23.1+0.19$ pounds. Therefore, plausible values for the average weight of all boxes of oranges filled by the company are between $22.91$ pounds and $23.29$ pounds.\n\nChoice B is incorrect and may result from conceptual or calculation errors.\n\nChoice C is incorrect and may result from conceptual or calculation errors.\n\nChoice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'a2162ea1' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that based on a sample selected at random, it's estimated that $32\%$ of all adults who own televisions use their televisions to watch nature shows, with an associated margin of error of $3.41\%$. Subtracting the margin of error from the estimate and adding the margin of error to the estimate gives an interval of plausible values for the true percentage of adults who own televisions who use their televisions to watch nature shows. This means it's plausible that between $32\%-3.41\%$, or $28.59\%$, and $32\%+3.41\%$, or $35.41\%$, of all adults who own televisions use their televisions to watch nature shows. Therefore, of the given choices, the most plausible conclusion is that between $28.59\%$ and $35.41\%$ of all adults who own televisions use their televisions to watch nature shows.\n\nChoice A is incorrect and may result from conceptual errors.\n\nChoice C is incorrect. To make a plausible conclusion about all adults who own televisions, the sample must be selected at random from all adults who own televisions, not just those who use their televisions to watch nature shows.\n\nChoice D is incorrect. Since the sample was selected at random from all adults who own televisions, a plausible conclusion can be made about all adults who own televisions.$EXPL$ WHERE id = 'e03f3477' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The given estimated mean has an associated margin of error because from sample data, the population mean can't be determined precisely. Rather, from the sample mean, an interval can be determined within which it's plausible that the population's mean is likely to lie. Since the estimated mean is $4.5$ miles with an associated margin of error of $0.5$ miles, it follows that between $4.5-0.5$ miles and $4.5+0.5$ miles, or between $4$ and $5$ miles, is plausibly the mean distance hiked for all visitors.\n\nChoices A, B, and C are incorrect. Based on the estimated mean, no determination can be made about the number of miles hiked for all visitors to the park.$EXPL$ WHERE id = 'f8f79e11' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The sample of $150$ largemouth bass was selected at random from all the largemouth bass in the pond, and since $30\%$ of the fish in the sample weighed more than $2$ pounds, it can be concluded that approximately $30\%$ of all largemouth bass in the pond weigh more than $2$ pounds.\n\nChoices A, B, and C are incorrect. Since the sample contained $150$ largemouth bass, of which $30\%$ weighed more than $2$ pounds, this result can be generalized only to largemouth bass in the pond, not to all fish in the pond.$EXPL$ WHERE id = '53d97af5' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that the candle starts with $17$ ounces of wax and has $6$ ounces of wax remaining after a period of time has passed. The amount of wax the candle has lost during the time period can be found by subtracting the remaining amount of wax from the amount of wax the candle was made of, which yields $17 - 6$ ounces, or $11$ ounces. This means the candle loses $11$ ounces of wax during that period of time. It's given that the amount of wax decreases by $1$ ounce every $4$ hours. If $h$ represents the number of hours the candle has been burning, it follows that $\frac{1}{4} = \frac{11}{h}$. Multiplying both sides of this equation by $4h$ yields $h = 44$. Therefore, the candle has been burning for $44$ hours.

Choice A is incorrect and may result from using the equation $\frac{1}{4} = \frac{h}{11}$ rather than $\frac{1}{4} = \frac{11}{h}$ to represent the situation, and then rounding to the nearest whole number.

Choice B is incorrect. This is the amount of wax, in ounces, remaining in the candle, not the number of hours it has been burning.

Choice C is incorrect and may result from using the equation $\frac{1}{4} = \frac{6}{h}$ rather than $\frac{1}{4} = \frac{11}{h}$ to represent the situation.$EXPL$ WHERE id = '8c515062' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The value of $4 - 3x$ can be found by isolating this expression in the given equation. Subtracting $2$ from both sides of the given equation yields $9(4 - 3x) = 8(4 - 3x) + 16$. Subtracting $8(4 - 3x)$ from both sides of this equation yields $9(4 - 3x) - 8(4 - 3x) = 16$, which gives $1(4 - 3x) = 16$, or $4 - 3x = 16$. Therefore, the value of $4 - 3x$ is $16$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect. This is the value of $x$, not $4 - 3x$.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'f60aa0dc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. For the given equation, $(x + 5)$ is a factor of both terms on the left-hand side. Therefore, the given equation can be rewritten as $\left(\frac{1}{4} - \frac{1}{3}\right)(x + 5) = -7$, or $\left(\frac{3}{12} - \frac{4}{12}\right)(x + 5) = -7$, which is equivalent to $-\frac{1}{12}(x + 5) = -7$. Multiplying both sides of this equation by $-12$ yields $x + 5 = 84$. Subtracting $5$ from both sides of this equation yields $x = 79$.

Choice A is incorrect. This is the value of $x$ for which the left-hand side of the given equation equals $\frac{7}{12}$, not $-7$.

Choice B is incorrect. This is the value of $x$ for which the left-hand side of the given equation equals $0$, not $-7$.

Choice D is incorrect. This is the value of $x$ for which the left-hand side of the given equation equals $-\frac{209}{12}$, not $-7$.$EXPL$ WHERE id = 'eafdbbbd' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. Adding the like terms on the left-hand side of the given equation yields $5(x - 5) = 10$. Dividing both sides of this equation by 5 yields $x - 5 = 2$.

Choice B is incorrect and may result from subtracting 5, not dividing by 5, on both sides of the equation $5(x - 5) = 10$. Choice C is incorrect. This is the value of x, not the value of $x - 5$. Choice D is incorrect. This is the value of $x + 5$, not the value of $x - 5$.$EXPL$ WHERE id = '45bba652' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It is given that the width of the dance floor is w feet. The length is 6 feet longer than the width; therefore, the length of the dance floor is $w + 6$. So the perimeter is $w + w + (w + 6) + (w + 6) = 4w + 12$.

Choice A is incorrect because it is the sum of one length and one width, which is only half the perimeter. Choice C is incorrect and may result from using the formula for the area instead of the formula for the perimeter and making a calculation error. Choice D is incorrect because this is the area, not the perimeter, of the dance floor.$EXPL$ WHERE id = '5ad9eff0' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. If an equation has infinitely many solutions, then the two sides of the equation must be equivalent. Multiplying each side of the given equation by $2$ yields $8x + 24 = a(x + 3)$. Since $8$ is a common factor of both terms on the left-hand side of this equation, the equation can be rewritten as $8(x + 3) = a(x + 3)$. The two sides of this equation are equivalent when $a = 8$. Therefore, if the given equation has infinitely many solutions, the value of $a$ is $8$.

Alternate approach: If the given equation, $4x + 12 = \frac{a(x+3)}{2}$, has infinitely many solutions, then both sides of this equation are equal for any value of $x$. If $x = 0$, then substituting $0$ for $x$ in the given equation yields $4(0) + 12 = \frac{a(0+3)}{2}$, or $12 = \frac{3}{2}a$. Dividing both sides of this equation by $\frac{3}{2}$ yields $8 = a$.

Choice A is incorrect. If the value of $a$ is $0$, the given equation is equivalent to $4x + 12 = 0$, which has one solution, not infinitely many solutions.

Choice B is incorrect. If the value of $a$ is $3$, the given equation is equivalent to $4x + 12 = \frac{3(x+3)}{2}$, or $4x + 12 = \frac{3}{2}x + \frac{9}{2}$, which has one solution, not infinitely many solutions.

Choice D is incorrect. If the value of $a$ is $12$, the given equation is equivalent to $4x + 12 = \frac{12(x+3)}{2}$, or $4x + 12 = 6x + 18$, which has one solution, not infinitely many solutions.$EXPL$ WHERE id = '40049d49' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. If the two sides of a linear equation are equivalent, then the equation is true for any value. If an equation is true for any value, it has infinitely many solutions. Since the two sides of the given linear equation $66x = 66x$ are equivalent, the given equation has infinitely many solutions.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '5a7ab8e8' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that the bowl starts with $20$ ounces of water and has $9$ ounces of water remaining after a period of time has passed. The amount of water the bowl has lost during the time period can be found by subtracting the remaining amount of water from the amount of water the bowl starts with, which yields $20 - 9$ ounces, or $11$ ounces. This means the bowl loses $11$ ounces of water during that period of time. It's given that the amount of water decreases by $1$ ounce every $4$ days. Letting $t$ represent the number of days the bowl has been uncovered, it follows that $\frac{1}{4} = \frac{11}{t}$. Multiplying both sides of this equation by $4t$ yields $t = 44$. Therefore, the bowl has been uncovered for $44$ days.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect. This is the value of $t$ for the equation $\frac{1}{4} = \frac{9}{t}$, not $\frac{1}{4} = \frac{11}{t}$.$EXPL$ WHERE id = '1ce51655' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Since p represents Megan's regular pay per hour, $1.5p$ represents the pay per hour in excess of 8 hours. Since Megan worked for 10 hours, she must have been paid p dollars per hour for 8 of the hours plus $1.5p$ dollars per hour for the remaining 2 hours. Therefore, since Megan earned \$137.50 for the 10 hours, the situation can be represented by the equation $137.5 = 8p + 2(1.5)p$. Distributing the 2 in the equation gives $137.5 = 8p + 3p$, and combining like terms gives $137.5 = 11p$. Dividing both sides by 11 gives $p = 12.5$. Therefore, Megan's regular wage is \$12.50.

Choices A and C are incorrect and may be the result of calculation errors. Choice D is incorrect and may result from finding the average hourly wage that Megan earned for the 10 hours of work.$EXPL$ WHERE id = '36ab4122' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $294$. Subtracting $18$ from each side of the given equation yields $\frac{6}{7}p = 36$. Multiplying each side of this equation by $\frac{7}{6}$ yields $p = 42$. Multiplying each side of this equation by $7$ yields $7p = 294$. Therefore, the value of $7p$ is $294$.$EXPL$ WHERE id = 'd0a2fed5' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that the cost to rent a commercial fishing boat is \$950 for the first $2$ hours and an additional \$50 per hour for each hour after the first $2$ hours. It's also given that $t$ represents the total number of hours and $t > 2$. Therefore, the number of additional hours after the first $2$ hours can be represented with the expression $t - 2$. The cost for these additional hours is \$50 per hour, so the cost for the additional hours can be represented by the expression $50(t - 2)$. The total cost can be calculated by adding the cost for the first 2 hours to the cost for the additional hours and can be represented by the expression $950 + 50(t - 2)$. It's also given that the total cost to rent the commercial fishing boat from the company for $t$ hours is \$1,100. Thus, the equation that represents this situation is $950 + 50(t - 2) = 1,100$.

Choice A is incorrect and may result from conceptual errors.

Choice B is incorrect and may result from conceptual errors.

Choice D is incorrect and may result from conceptual errors.$EXPL$ WHERE id = '76f29fa5' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $60$. Subtracting $t$ from both sides of the given equation yields $2(3t - 10) = 40 + 3t$. Applying the distributive property to the left-hand side of this equation yields $6t - 20 = 40 + 3t$. Adding $20$ to both sides of this equation yields $6t = 60 + 3t$. Subtracting $3t$ from both sides of this equation yields $3t = 60$. Therefore, the value of $3t$ is $60$.$EXPL$ WHERE id = 'ce6b52d8' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $37$. It's given that the museum earns revenue of \$14 for each tablet rented for the day. It's also given that on Wednesday, the museum earned \$406 in profit from renting tablets after paying daily expenses of \$112. Let $x$ represent the number of tablets the museum rented on Wednesday. It follows that the total revenue can be represented by the expression $14x$. Because $\text{profit} = \text{total revenue} - \text{total expenses}$, the equation $406 = 14x - 112$ represents this situation. Adding $112$ to both sides of this equation yields $14x = 518$. Dividing both sides of this equation by $14$ yields $x = 37$. Therefore, the museum rented $37$ tablets on Wednesday.$EXPL$ WHERE id = 'feb78194' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Multiplying the given equation by 2 on each side yields $2\left(4x - \frac{1}{2}\right) = 2(-5)$. Applying the distributive property, this equation can be rewritten as $2(4x) - 2\left(\frac{1}{2}\right) = 2(-5)$, or $8x - 1 = -10$.

Choices A, B, and C are incorrect and may result from calculation errors in solving the given equation for $x$ and then substituting that value of x in the expression $8x - 1$.$EXPL$ WHERE id = 'ce314070' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is 1.2. One way to solve the equation $2(p + 1) + 8(p - 1) = 5p$ is to first distribute the terms outside the parentheses to the terms inside the parentheses: $2p + 2 + 8p - 8 = 5p$. Next, combine like terms on the left side of the equal sign: $10p - 6 = 5p$. Subtracting $10p$ from both sides yields $-6 = -5p$. Finally, dividing both sides by $-5$ gives $p = \frac{6}{5}$, which is equivalent to $p = 1.2$. Note that 1.2 and $6/5$ are examples of ways to enter a correct answer.$EXPL$ WHERE id = '4f669597' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Subtracting $4(x + 4)$ from both sides of the given equation yields $1(x + 4) = 29$, or $x + 4 = 29$. Therefore, the value of $x + 4$ is $29$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect. This is the value of $x$, not $x + 4$.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '620abf36' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $34$. It's given that a line segment has a length of $115 \text{ cm}$ and is divided into three parts, where one part is $47 \text{ cm}$ long and the other two parts have lengths that are equal. If $x$ represents the length, in cm, of each of the two parts of equal length, then the equation $47 + x + x = 115$, or $47 + 2x = 115$, represents this situation. Subtracting $47$ from each side of this equation yields $2x = 68$. Dividing each side of this equation by $2$ yields $x = 34$. Therefore, the length, in cm, of one of the two parts of equal length is $34$.$EXPL$ WHERE id = '79cf8505' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $42$. The expression $(x + 6)$ is a factor of both terms on the left-hand side of the given equation. Therefore, the given equation can be written as $(x + 6)\left(\frac{1}{3} - \frac{1}{2}\right) = -8$, or $(x + 6)\left(-\frac{1}{6}\right) = -8$. Multiplying each side of this equation by $-6$ yields $x + 6 = 48$. Subtracting $6$ from each side of this equation yields $x = 42$. Therefore, the value of $x$ that is the solution to the given equation is $42$.$EXPL$ WHERE id = 'bf749912' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is 22.4. If the height of the plant increased by an average of 1.20 centimeters per day for 12 days, then its total growth over the 12 days was $(1.20)(12) = 14.4$ centimeters. The plant was 36.8 centimeters tall after 12 days, so at the beginning of the study its height was $36.8 - 14.4 = 22.4$ centimeters. Note that 22.4 and $112/5$ are examples of ways to enter a correct answer.

Alternate approach: The equation $36.8 = 12(1.20) + h$ can be used to represent this situation, where h is the height of the plant, in centimeters, at the beginning of the study. Solving this equation for h yields 22.4 centimeters.$EXPL$ WHERE id = 'f09097b1' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Distributing the a on the left-hand side of the equation gives $3a - b - ax = -1 - 2x$. Rearranging the terms in each side of the equation yields $-ax + 3a - b = -2x - 1$. Since the equation has infinitely many solutions, it follows that the coefficients of x and the free terms on both sides must be equal. That is, $-a = -2$, or $a = 2$, and $3a - b = -1$. Substituting 2 for a in the equation $3a - b = -1$ gives $3(2) - b = -1$, so $b = 7$.

Choice A is incorrect and may be the result of a conceptual error when finding the value of b. Choices C and D are incorrect and may result from making a sign error when simplifying.$EXPL$ WHERE id = '70e29454' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Subtracting $16$ from both sides of the given equation yields $30 = 2(x - 8)$. Therefore, the value of $2(x - 8)$ is $30$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '018a2704' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. This equation has no solution when there is no value of x that produces a true statement. Solving the given equation for x by dividing both sides by $(b - 2)$ gives $x = \frac{8}{(b - 2)}$. When $(b - 2) = 0$, the right-hand side of this equation will be undefined, and the equation will have no solution. Therefore, when $b = 2$, there is no value of x that satisfies the given equation.

Choices B, C, and D are incorrect. Substituting 4, 6, and 10 for b in the given equation yields exactly one solution, rather than no solution, for x. For example, substituting 4 for b in the given equation yields $(4 - 2)x = 8$, or $2x = 8$. Dividing both sides of $2x = 8$ by 2 yields $x = 4$. Similarly, if $b = 6$ or $b = 10$, $x = 2$ and $x = 1$, respectively.$EXPL$ WHERE id = '12ee1edc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $2$. An equation with one variable, $x$, has infinitely many solutions only when both sides of the equation are equal for any defined value of $x$. It's given that $2x + 16 = a(x + 8)$, where $a$ is a constant. This equation can be rewritten as $2(x + 8) = a(x + 8)$. If this equation has infinitely many solutions, then both sides of this equation are equal for any defined value of $x$. Both sides of this equation are equal for any defined value of $x$ when $2 = a$. Therefore, if the equation has infinitely many solutions, the value of $a$ is $2$.

Alternate approach: If the given equation, $2x + 16 = a(x + 8)$, has infinitely many solutions, then both sides of this equation are equal for any value of $x$. If $x = 0$, then substituting $0$ for $x$ in $2x + 16 = a(x + 8)$ yields $2(0) + 16 = a(0 + 8)$, or $16 = 8a$. Dividing both sides of this equation by 8 yields $2 = a$.$EXPL$ WHERE id = '15daa8d6' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The height of the tree at a given time is equal to its height when it was planted plus the number of feet that the tree grew. In the given equation, 14 represents the height of the tree at the given time, and 6 represents the height of the tree when it was planted. It follows that $2n$ represents the number of feet the tree grew from the time it was planted until the time it reached a height of 14 feet. Since n represents the number of years between the given time and the time the tree was planted, 2 must represent the average number of feet the tree grew each year.

Choice A is incorrect and may result from interpreting the coefficient 2 as doubling instead of as increasing by 2 each year. Choice C is incorrect. The height of the tree when it was 1 year old was $2(1) + 6 = 8$ feet, not 2 feet. Choice D is incorrect. No information is given to connect the growth of one particular tree to the growth of similar trees.$EXPL$ WHERE id = 'aa85b138' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Because 2 is a factor of both $2x$ and 6, the expression $2x - 6$ can be rewritten as $2(x - 3)$. Substituting $2(x - 3)$ for $2x - 6$ on the left-hand side of the given equation yields $3(2)(x - 3) - 11 = 4(x - 3) + 6$, or $6(x - 3) - 11 = 4(x - 3) + 6$. Subtracting $4(x - 3)$ from both sides of this equation yields $2(x - 3) - 11 = 6$. Adding 11 to both sides of this equation yields $2(x - 3) = 17$. Dividing both sides of this equation by 2 yields $x - 3 = \frac{17}{2}$.

Alternate approach: Distributing 3 to the quantity $2x - 6$ on the left-hand side of the given equation and distributing 4 to the quantity $(x - 3)$ on the right-hand side yields $6x - 18 - 11 = 4x - 12 + 6$, or $6x - 29 = 4x - 6$. Subtracting $4x$ from both sides of this equation yields $2x - 29 = -6$. Adding 29 to both sides of this equation yields $2x = 23$. Dividing both sides of this equation by 2 yields $x = \frac{23}{2}$. Therefore, the value of $x - 3$ is $\frac{23}{2} - 3$, or $\frac{17}{2}$.

Choice A is incorrect. This is the value of x, not $x - 3$. Choices C and D are incorrect. If the value of $x - 3$ is $\frac{15}{2}$ or $-\frac{15}{2}$, it follows that the value of x is $\frac{21}{2}$ or $-\frac{9}{2}$, respectively. However, solving the given equation for x yields $x = \frac{23}{2}$. Therefore, thevalue of $x - 3$ can't be $\frac{15}{2}$ or $-\frac{15}{2}$.$EXPL$ WHERE id = '7a5a74a6' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It’s given that the equation $15,000 = 2.00x - 4,500$ represents this situation for a month where $x$ tape dispensers are created and sold. It’s also given that the company calculates its monthly profit, in dollars, by subtracting its fixed monthly costs, in dollars, from its monthly sales revenue, in dollars. It follows that $2.00x$ represents the monthly sales revenue, in dollars. Therefore, the best interpretation of $2.00x$ in this context is the monthly sales revenue from selling $x$ tape dispensers.

Choice B is incorrect. This is the best interpretation of $2.00$, not $2.00x$.

Choice C is incorrect and may result from conceptual errors.

Choice D is incorrect. This is the best interpretation of $4,500$, not $2.00x$.$EXPL$ WHERE id = '9d4270fe' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. A line in the $xy$-plane can be written as $y = mx + b$, where $m$ is the slope of the line and $b$ is the $y$-coordinate of the $y$-intercept. The graph shown is a line passing through the points $(0, 35)$ and $(90, 0)$. Substituting $0$ for $x$ and $35$ for $y$ in the equation $y = mx + b$ yields $35 = m(0) + b$, or $35 = b$. Substituting $35$ for $b$, $90$ for $x$, and $0$ for $y$ in the equation $y = mx + b$ yields $0 = 90m + 35$. Subtracting $35$ from both sides of this equation yields $-35 = 90m$. Dividing both sides of this equation by $90$ yields $-\frac{35}{90} = m$, or $-\frac{7}{18} = m$. Substituting $-\frac{7}{18}$ for $m$ and $35$ for $b$ in the equation $y = mx + b$ yields $y = -\frac{7}{18}x + 35$. Multiplying both sides of this equation by $18$ yields $18y = -7x + 35(18)$, or $18y = -7x + 630$. Adding $7x$ to both sides of this equation yields $7x + 18y = 630$. Therefore, the equation $7x + 18y = 630$ represents the relationship between $x$ and $y$ modeled by the graph.

Choice A is incorrect. The point $(0, 35)$ is not on the graph of this equation, since $7(0) + 18 = 18$, not $35$.

Choice C is incorrect. The point $(0, 35)$ is not on the graph of this equation, since $18(0) + 7 = 7$, not $35$.

Choice D is incorrect. The point $(90, 0)$ is not on the graph of this equation, since $18(90) + 7(0) = 1,620$, not $630$.$EXPL$ WHERE id = '00b9bd37' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $4.51$. It's given that the equation $4.51x + 6.07y = 896.86$ represents this situation, where $x$ is the number of smaller containers sold, $y$ is the number of larger containers sold, and $896.86$ is the store's total sales, in dollars, of blueberries last month. Therefore, $4.51x$ represents the store's sales, in dollars, of smaller containers, and $6.07y$ represents the store's sales, in dollars, of larger containers. Since $x$ is the number of smaller containers sold, the price, in dollars, of each smaller container is $4.51$.$EXPL$ WHERE id = 'a04190b7' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. A line in the $xy$-plane can be represented by an equation of the form $y = mx + b$, where $m$ is the slope and $b$ is the $y$-coordinate of the $y$-intercept of the line. It's given that line $s$ passes through the point $(0, 0)$. Therefore, the $y$-coordinate of the $y$-intercept of line $s$ is $0$. It's also given that line $s$ is parallel to the line represented by the equation $y = 18x + 2$. Since parallel lines have the same slope, it follows that the slope of line $s$ is $18$. Therefore, line $s$ can be represented by the equation $y = mx + b$, where $m = 18$ and $b = 0$. Substituting $18$ for $m$ and $0$ for $b$ in $y = mx + b$ yields the equation $y = 18x + 0$, or $y = 18x$. If line $s$ passes through the point $(4, d)$, then when $x = 4$, $y = d$ for the equation $y = 18x$. Substituting $4$ for $x$ and $d$ for $y$ in this equation yields $d = 18(4)$, or $d = 72$.

Choice A is incorrect. This is the $y$-coordinate of the $y$-intercept of the line represented by the equation $y = 18x + 2$.

Choice B is incorrect. This is the slope of the line represented by the equation $y = 18x + 2$.

Choice D is incorrect. The line represented by the equation $y = 18x + 2$, not line $s$, passes through the point $(4, 74)$.$EXPL$ WHERE id = '63be6c9a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $9$. It's given that the equation $y = px + r$ defines the line. In this equation, $p$ represents the slope of the line and $r$ represents the $y$-coordinate of the $y$-intercept of the line. It's given that the line has a slope of $9$. Therefore, the value of $p$ is $9$.$EXPL$ WHERE id = 'a4989860' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{18}{11}$. For a line that passes through the points $(x_1, y_1)$ and $(x_2, y_2)$ in the $xy$-plane, the slope of the line can be calculated using the slope formula, $m = \frac{y_2 - y_1}{x_2 - x_1}$. It's given that a line passes through the points $(4, 6)$ and $(15, 24)$ in the $xy$-plane. Substituting $(4, 6)$ for $(x_1, y_1)$ and $(15, 24)$ for $(x_2, y_2)$ in the slope formula, $m = \frac{y_2 - y_1}{x_2 - x_1}$, yields $m = \frac{24 - 6}{15 - 4}$, or $m = \frac{18}{11}$. Therefore, the slope of the line is $\frac{18}{11}$. Note that $18/11$ and $1.636$ are examples of ways to enter a correct answer.$EXPL$ WHERE id = 'fb43b85f' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{55}{4}$. In the $xy$-plane, the graph of an equation in the form $y = mx + b$, where $m$ and $b$ are constants, has a slope of $m$ and a $y$-intercept of $(0, b)$. Applying the distributive property to the right-hand side of the given equation yields $y = \frac{27}{4}x + \frac{15}{4} + 7x$. Combining like terms yields $y = \frac{55}{4}x + \frac{15}{4}$. This equation is in the form $y = mx + b$, where $m = \frac{55}{4}$ and $b = \frac{15}{4}$. It follows that the slope of the graph of $y = \frac{1}{4}(27x + 15) + 7x$ in the $xy$-plane is $\frac{55}{4}$. Note that $55/4$ and $13.75$ are examples of ways to enter a correct answer.$EXPL$ WHERE id = '9ed4c1a2' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that in triangle $QRS$, sides $QR$ and $RS$ each have a length of $x$ centimeters. Therefore, the expression $2x$ represents the sum of the lengths, in centimeters, of sides $QR$ and $RS$. It's also given that side $SQ$ has a length of $y$ centimeters. Therefore, the expression $2x + y$ represents the sum of the lengths, in centimeters, of sides $QR$, $RS$, and $SQ$. Since $2x + y$ is the sum of the lengths, in centimeters, of the three sides of the triangle and $2x + y = 37$, it follows that $37$ is the sum of the lengths, in centimeters, of the three sides of the triangle.

Choice A is incorrect. The difference, in centimeters, between the lengths of sides $QR$ and $SQ$ is $x - y$, not $37$.

Choice B is incorrect. The difference, in centimeters, between the lengths of sides $QR$ and $RS$ is $x - x$, or $0$, not $37$.

Choice D is incorrect. The length, in centimeters, of one of the two sides of equal length is $x$, not $37$.$EXPL$ WHERE id = '400798d6' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that a neighborhood consists of a $2$-hectare park and a $35$-hectare residential area and that the total number of trees in the neighborhood is $3,934$. It's also given that the equation $2x + 35y = 3,934$ represents this situation. Since the total number of trees for a given area can be determined by taking the number of hectares times the average number of trees per hectare, this must mean that the terms $2x$ and $35y$ correspond to the number of trees in the park and in the residential area, respectively. Since $2x$ corresponds to the number of trees in the park, and $2$ is the size of the park, in hectares, $x$ must represent the average number of trees per hectare in the park.

Choice B is incorrect and may result from conceptual errors.

Choice C is incorrect and may result from conceptual errors.

Choice D is incorrect and may result from conceptual errors.$EXPL$ WHERE id = '038d87d7' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The slope, $m$, of a line in the $xy$-plane can be found using two points on the line, $(x_1, y_1)$ and $(x_2, y_2)$, and the slope formula $m = \frac{y_2 - y_1}{x_2 - x_1}$. Based on the given table, the line representing the relationship between $x$ and $y$ in the $xy$-plane passes through the points $(-6, n + 184)$, $(-3, n + 92)$, and $(0, n)$, where $n$ is a constant. Substituting two of these points, $(-3, n + 92)$ and $(0, n)$, for $(x_1, y_1)$ and $(x_2, y_2)$, respectively, in the slope formula yields $m = \frac{n - (n + 92)}{0 - (-3)}$, which is equivalent to $m = \frac{n - n - 92}{0 + 3}$, or $m = -\frac{92}{3}$. Therefore, the slope of the line that represents this relationship in the $xy$-plane is $-\frac{92}{3}$.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '6f6dfe3e' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The number of birds can be found by calculating the value of $b$ when $r = 16$ in the given equation. Substituting $16$ for $r$ in the given equation yields $2.5b + 5(16) = 80$, or $2.5b + 80 = 80$. Subtracting $80$ from both sides of this equation yields $2.5b = 0$. Dividing both sides of this equation by $2.5$ yields $b = 0$. Therefore, if the business cares for $16$ reptiles on a given day, it can care for $0$ birds on this day.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '637022d2' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that figure A and figure B (not shown) are both regular polygons and the sum of the perimeters of the two figures is $63$ inches. It's also given that $x$ is the number of sides of figure A and $y$ is the number of sides of figure B, and that the equation $3x + 6y = 63$ represents this situation. Thus, $3x$ and $6y$ represent the perimeters, in inches, of figure A and figure B, respectively. Since $6y$ represents the perimeter, in inches, of figure B and $y$ is the number of sides of figure B, it follows that each side of figure B has a length of $6$ inches.

Choice B is incorrect. The number of sides of figure B is $y$, not $6$.

Choice C is incorrect. Since the perimeter, in inches, of figure A is represented by $3x$, each side of figure A has a length of $3$ inches, not $6$ inches.

Choice D is incorrect. The number of sides of figure A is $x$, not $6$.$EXPL$ WHERE id = '2e1a7f66' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{5}{13}$. The graph of a line in the $xy$-plane can be represented by the equation $y = mx + b$, where $m$ is the slope of the line and $b$ is the $y$-coordinate of the $y$-intercept. The given equation can be written as $y = \left(\frac{5}{13}\right)x - 23$. Therefore, the slope of the graph of this equation in the $xy$-plane is $\frac{5}{13}$. Note that $5/13$, $.3846$, $0.385$, and $0.384$ are examples of ways to enter a correct answer.$EXPL$ WHERE id = 'ca452900' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that line $s$ is parallel to line $r$ in the $xy$-plane. This means that the slope of line $r$ is equal to the slope of line $s$. Line $r$ is defined by the equation $4x - 9y = 3$. This equation can be written in slope-intercept form $y = mx + b$, where $m$ represents the slope of the line and $b$ represents the $y$-coordinate of the $y$-intercept of the line. Subtracting $4x$ from both sides of the equation $4x - 9y = 3$ yields $-9y = -4x + 3$. Dividing both sides of this equation by $-9$ yields $y = \frac{4}{9}x - \frac{1}{3}$. Therefore, the slope of line $r$ is $\frac{4}{9}$. Since parallel lines have equal slopes, the slope of line $s$ is also $\frac{4}{9}$.

Choice A is incorrect. This is the reciprocal of the slope of line $s$, not the slope of line $s$.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'c39dbbdf' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. An equation defining a line in the $xy$-plane can be written in the form $y = mx + b$, where $m$ represents the slope and $(0, b)$ represents the $y$-intercept of the line. It's given that line $k$ passes through the point $(0, -5)$; therefore, $b = -5$. The slope, $m$, of a line can be found using any two points on the line, $(x_1, y_1)$ and $(x_2, y_2)$, and the slope formula $m = \frac{y_2 - y_1}{x_2 - x_1}$. Substituting the points $(0, -5)$ and $(1, -1)$ for $(x_1, y_1)$ and $(x_2, y_2)$, respectively, in the slope formula yields $m = \frac{(-1 - (-5))}{(1 - 0)}$, or $m = 4$. Substituting $4$ for $m$ and $-5$ for $b$ in the equation $y = mx + b$ yields $y = 4x - 5$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'f81a0503' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that when line $n$ is graphed in the $xy$-plane, it has an $x$-intercept of $(-4, 0)$ and a $y$-intercept of $\left(0, \frac{86}{3}\right)$. The slope, $m$, of a line can be found using any two points on the line, $(x_1, y_1)$ and $(x_2, y_2)$, and the slope formula $m = \frac{y_2 - y_1}{x_2 - x_1}$. Substituting the points $(-4, 0)$ and $\left(0, \frac{86}{3}\right)$ for $(x_1, y_1)$ and $(x_2, y_2)$, respectively, in the slope formula yields $m = \frac{\frac{86}{3} - 0}{0 - (-4)}$, or $m = \frac{43}{6}$. Therefore, the slope of line $n$ is $\frac{43}{6}$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect. This is the slope of a line that has an $x$-intercept of $\left(\frac{86}{3}, 0\right)$ and a $y$-intercept of $(0, -4)$.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '265f2a53' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that a total of $2$ squares each have side length $r$. Therefore, each of the squares has perimeter $4r$. Since there are a total of $2$ squares, the sum of the perimeters of these squares is $4r + 4r$, which is equivalent to $2(4r)$, or $8r$. It's also given that a total of $6$ equilateral triangles each have side length $t$. Therefore, each of the equilateral triangles has perimeter $3t$. Since there are a total of $6$ equilateral triangles, the sum of the perimeters of these triangles is $3t + 3t + 3t + 3t + 3t + 3t$, which is equivalent to $6(3t)$, or $18t$. Since the sum of the perimeters of the squares is $8r$ and the sum of the perimeters of the triangles is $18t$, the sum of the perimeters of all these squares and triangles is $8r + 18t$. It's given that the sum of the perimeters of all these squares and triangles is $210$. Therefore, the equation $8r + 18t = 210$ represents this situation.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '62ef6f73' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Since a 160-pound adult uses $200$ calories for every $30$ minutes of hiking, then the same adult uses $200h$ calories after hiking for $h$ 30-minute periods. Similarly, the same adult uses $150b$ calories after bicycling for $b$ 30-minute periods. Therefore, the equation $200h + 150b = 1,900$ represents the situation where a 160-pound adult uses a total of $1,900$ calories from hiking for $h$ 30-minute periods and bicycling for $b$ 30-minute periods. It's given that the adult completes $1$ hour, or $2$ 30-minute periods, of bicycling. Substituting $2$ for $b$ in the equation $200h + 150b = 1,900$ yields $200h + 150(2) = 1,900$, or $200h + 300 = 1,900$. Subtracting $300$ from both sides of this equation yields $200h = 1,600$. Dividing both sides by $200$ yields $h = 8$. Since $h$ represents the number of 30-minute periods spent hiking and there are $2$ 30-minute periods in every hour, it follows that the adult will need to hike for $\frac{8}{2}$, or $4$ hours to use a total of $1,900$ calories from bicycling and hiking.

Choice A is incorrect and may result from solving the equation $200h = 1,900$. This represents $0$ 30-minute periods bicycling instead of $2$. Choice B is incorrect and may result from solving the equation $200h + 150 = 1,900$. This represents $1$ 30-minute period of bicycling instead of $2$. Choice C is incorrect. This may result from determining that the number of 30-minute periods the adult should hike is $8$, but then subtracting $2$ from $8$, rather than dividing $8$ by $2$, to find the number of hours the adult should hike.$EXPL$ WHERE id = '431c3038' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that line $k$ is defined by $y = 7x + \frac{1}{8}$. For an equation in slope-intercept form $y = mx + b$, $m$ represents the slope of the line defined by this equation in the $xy$-plane and $b$ represents the $y$-coordinate of the $y$-intercept of this line. Therefore, the slope of line $k$ is $7$. It's also given that line $j$ is perpendicular to line $k$ in the $xy$-plane. Therefore, the slope of line $j$ is the opposite reciprocal of the slope of line $k$. The opposite reciprocal of $7$ is $-\frac{1}{7}$. Therefore, the slope of line $j$ is $-\frac{1}{7}$.

Choice A is incorrect. This is the opposite reciprocal of the $y$-coordinate of the $y$-intercept, not the slope, of line $k$.

Choice C is incorrect. This is the $y$-coordinate of the $y$-intercept of line $k$, not the slope of line $j$.

Choice D is incorrect. This is the slope of a line that is parallel, not perpendicular, to line $k$.$EXPL$ WHERE id = '92aa3a94' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The relationship between $s$ and $P$ can be modeled by a linear equation of the form $P = ks + a$, where $k$ and $a$ are constants. The table shows that $P$ increases by $10$ when $s$ increases by $3$, so $k = \frac{10}{3}$. To solve for $a$, substitute one of the given pairs of values for $s$ and $P$: when $s = 3$, $P = 8$, so $8 = \frac{10}{3}(3) + a$, which yields $a = -2$. The solution is therefore $P = \frac{10}{3}s - 2$.

Choice A is incorrect. When $s = 3$, $P = 8$, but $3(3) + 10 = 19 \neq 8$. Choice B is incorrect. This may result from using the first number given for $P$ in the table as the constant term $a$ in the linear equation $P = ks + a$, which is true only when $s = 0$. Choice D is incorrect and may result from using the reciprocal of the slope of the line.$EXPL$ WHERE id = 'd62ad380' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that a batch of banana milkshakes consists of $4$ cups of ice cream and $2$ bananas and has $1,114$ mg of calcium. It's also given that there is $276$ mg of calcium in $1$ cup of the ice cream used to make this batch of milkshakes. It follows that the total amount of calcium in $4$ cups of ice cream is $4(276)$, or $1,104$ mg. Let $x$ represent the amount of calcium, in mg, in $1$ banana. It follows that the total amount of calcium in $2$ bananas is $2x$ mg. Since the batch of banana milkshakes has $1,114$ mg of calcium, the equation $1,104 + 2x = 1,114$ represents this situation. Subtracting $1,104$ from both sides of this equation yields $2x = 10$. Dividing both sides of this equation by $2$ yields $x = 5$. Therefore, the amount of calcium in $1$ banana is $5$ mg.

Choice B is incorrect. This is the amount of calcium, in mg, in $2$ bananas, not in $1$ banana.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect. This is the amount of calcium, in mg, in $4$ cups of ice cream, not in $1$ banana.$EXPL$ WHERE id = '0d1b1e35' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that the equation $4x + 6y = 36$ represents the situation where Lily filled $x$ small containers and $y$ large containers with all the jam she made, which was $36$ cups. Therefore, $6y$ represents the total number of cups of jam in the large containers.

Choice A is incorrect. The number of large containers Lily filled is represented by $y$, not $6y$.

Choice B is incorrect. The number of small containers Lily filled is represented by $x$, not $6y$.

Choice D is incorrect. The total number of cups of jam in the small containers is represented by $4x$, not $6y$.$EXPL$ WHERE id = 'df78b361' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The graph shown is a line passing through the points $(0, 40)$ and $(60, 0)$. Since the relationship between $x$ and $y$ is linear, if two points on the graph make a linear equation true, then the equation represents the relationship. Substituting $0$ for $x$ and $40$ for $y$ in the equation in choice B, $8x + 12y = 480$, yields $8(0) + 12(40) = 480$, or $480 = 480$, which is true. Substituting $60$ for $x$ and $0$ for $y$ in the equation $8x + 12y = 480$ yields $8(60) + 12(0) = 480$, or $480 = 480$, which is true. Therefore, the equation $8x + 12y = 480$ represents the relationship between $x$ and $y$.

Choice A is incorrect. The point $(0, 40)$ is not on the graph of this equation, since $40 = 8(0) + 12$, or $40 = 12$, is not true.

Choice C is incorrect. The point $(0, 40)$ is not on the graph of this equation, since $40 = 12(0) + 8$, or $40 = 8$, is not true.

Choice D is incorrect. The point $(0, 40)$ is not on the graph of this equation, since $12(0) + 8(40) = 480$, or $320 = 480$, is not true.$EXPL$ WHERE id = '2e0290c3' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. An equation of a line can be written in the form $y = mx + b$, where $m$ is the slope of the line and $(0, b)$ is the $y$-intercept of the line. The line shown passes through the point $(0, -8)$, so $b = -8$. The line shown also passes through the point $(-8, 0)$. The slope, $m$, of a line passing through two points $(x_1, y_1)$ and $(x_2, y_2)$ can be calculated using the equation $m = \frac{y_2 - y_1}{x_2 - x_1}$. For the points $(0, -8)$ and $(-8, 0)$, this gives $m = \frac{(-8) - 0}{0 - (-8)}$, or $m = -1$. Substituting $-8$ for $b$ and $-1$ for $m$ in $y = mx + b$ yields $y = (-1)x + (-8)$, or $y = -x - 8$. Therefore, an equation of the graph shown is $y = -x - 8$.

Choice A is incorrect. This is an equation of a line with a slope of $-2$, not $-1$.

Choice B is incorrect. This is an equation of a line with a slope of $1$, not $-1$.

Choice D is incorrect. This is an equation of a line with a slope of $2$, not $-1$.$EXPL$ WHERE id = 'c307283c' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{44}{3}$. A linear equation can be written in the form $y = mx + b$, where $m$ is the slope of the graph of the equation in the $xy$-plane and $(0, b)$ is the $y$-intercept. Distributing the $\frac{1}{3}$ in the equation $y = \frac{1}{3}(29x + 10) + 5x$ yields $y = \frac{29}{3}x + \frac{10}{3} + 5x$. Combining like terms on the right-hand side of this equation yields $y = \frac{44}{3}x + \frac{10}{3}$. This equation is in the form $y = mx + b$, where $m = \frac{44}{3}$ and $b = \frac{10}{3}$. Therefore, the slope of the graph of the given equation in the $xy$-plane is $\frac{44}{3}$. Note that $44/3$, $14.66$, and $14.67$ are examples of ways to enter a correct answer.$EXPL$ WHERE id = 'e0f59119' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that the equation $80S + 90C = 1,120$ represents this situation, where $S$ is the number of square tokens won, $C$ is the number of circle tokens won, and $1,120$ is the total number of points the tokens are worth. It follows that $80S$ represents the total number of points the square tokens are worth. Therefore, each square token is worth $80$ points. It also follows that $90C$ represents the total number of points the circle tokens are worth. Therefore, each circle token is worth $90$ points. Since a circle token is worth $90$ points and a square token is worth $80$ points, then a circle token is worth $90 - 80$, or $10$, more points than a square token.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect. This is the number of points a circle token is worth.

Choice C is incorrect. This is the number of points a square token is worth.$EXPL$ WHERE id = '483d208d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. An equation representing the linear relationship between $x$ and $y$ can be written in slope-intercept form $y = mx + b$, where $m$ is the slope of the graph of the equation in the $xy$-plane and $(0, b)$ is the $y$-intercept. The slope, $m$, can be calculated using two ordered pairs, $(x_1, y_1)$ and $(x_2, y_2)$, and the formula $m = \frac{y_2 - y_1}{x_2 - x_1}$. Substituting the ordered pairs $(-6, 65)$ and $(6, 29)$ from the table for $(x_1, y_1)$ and $(x_2, y_2)$, respectively, in this formula yields $m = \frac{29 - 65}{6 - (-6)}$, which is equivalent to $m = \frac{-36}{12}$, or $m = -3$. Substituting $-3$ for $m$ in the formula $y = mx + b$ yields $y = -3x + b$. Substituting the point $(-6, 65)$ into this equation yields $65 = -3(-6) + b$, or $65 = 18 + b$. Subtracting $18$ from both sides of this equation yields $47 = b$. Substituting $47$ for $b$ in the equation $y = -3x + b$ yields $y = -3x + 47$. Adding $3x$ to both sides of this equation yields $3x + y = 47$. Multiplying both sides of this equation by $3$ yields $9x + 3y = 141$.

Choice B is incorrect. Substituting the point $(-6, 65)$ from the table into this equation yields $9(-6) + 3(65) = 3$, or $141 = 3$, which is false.

Choice C is incorrect. Substituting the point $(-6, 65)$ from the table into this equation yields $3(-6) + 9(65) = 141$, or $567 = 141$, which is false.

Choice D is incorrect. Substituting the point $(-6, 65)$ from the table into this equation yields $3(-6) + 9(65) = 3$, or $567 = 3$, which is false.$EXPL$ WHERE id = '606cdce7' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The linear relationship between $x$ and $y$ can be represented by the equation $y = mx + b$, where $m$ is the slope of the line in the $xy$-plane that represents the relationship, and $b$ is the $y$-coordinate of the $y$-intercept. The slope can be computed using any two points on the line. The slope of a line between any two points, $(x_1, y_1)$ and $(x_2, y_2)$, on the line can be calculated using the slope formula, $m = \frac{y_2 - y_1}{x_2 - x_1}$. In the given table, each value of $x$ and its corresponding value of $y$ can be represented by a point $(x, y)$. In the given table, when the value of $x$ is $1$, the corresponding value of $y$ is $11$ and when the value of $x$ is $2$, the corresponding value of $y$ is $16$. Therefore, the points $(1, 11)$ and $(2, 16)$ are on the line. Substituting $(1, 11)$ and $(2, 16)$ for $(x_1, y_1)$ and $(x_2, y_2)$, respectively, in the slope formula yields $m = \frac{16 - 11}{2 - 1}$, or $m = 5$. Substituting $5$ for $m$ in the equation $y = mx + b$ yields $y = 5x + b$. Substituting the first value of $x$ in the table, $1$, and its corresponding value of $y$, $11$, for $x$ and $y$, respectively, in this equation yields $11 = 5(1) + b$, or $11 = b + 5$. Subtracting $5$ from both sides of this equation yields $6 = b$. Substituting $6$ for $b$ in the equation $y = 5x + b$ yields $y = 5x + 6$. Therefore, the equation $y = 5x + 6$ represents the linear relationship between $x$ and $y$.

Choice B is incorrect. For this relationship, when the value of $x$ is $1$, the corresponding value of $y$ is $16$, not $11$.

Choice C is incorrect. For this relationship, when the value of $x$ is $2$, the corresponding value of $y$ is $17$, not $16$.

Choice D is incorrect. For this relationship, when the value of $x$ is $1$, the corresponding value of $y$ is $17$, not $11$.$EXPL$ WHERE id = 'bbb0359a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $3$. It's given that Cameron drove $60$ miles per hour for $x$ hours; therefore, the distance driven at this speed can be represented by $60x$. He then drove $50$ miles per hour for $y$ hours; therefore, the distance driven at this speed can be represented by $50y$. Since Cameron drove $210$ total miles, the equation $60x + 50y = 210$ represents this situation. If $x = 1$, substitution yields $60(1) + 50y = 210$, or $60 + 50y = 210$. Subtracting $60$ from both sides of this equation yields $50y = 150$. Dividing both sides of this equation by $50$ yields $y = 3$.$EXPL$ WHERE id = '9c7741c6' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. A linear equation can be written in the form $y = mx + b$, where $m$ is the slope of the graph of the equation in the $xy$-plane and $(0, b)$ is the $y$-intercept. Subtracting $10x$ from each side of the given equation, $10x - 5y = -12$, yields $-5y = -10x - 12$. Dividing each side of this equation by $-5$ yields $y = 2x + \frac{12}{5}$. This equation is in the form $y = mx + b$, where $m = 2$. Therefore, the slope of the graph of the given equation in the $xy$-plane is $2$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '51568fb9' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. When the graph of an equation in the form $Ax + By = C$, where $A$, $B$, and $C$ are constants, is shifted down $k$ units in the $xy$-plane, the resulting graph can be represented by the equation $Ax + B(y + k) = C$. It's given that the graph of $27x + 33y = 297$ is shifted down $5$ units in the $xy$-plane. Therefore, the resulting graph can be represented by the equation $27x + 33(y + 5) = 297$, or $27x + 33y + 165 = 297$. Subtracting $165$ from both sides of this equation yields $27x + 33y = 132$. The $y$-intercept of the graph of an equation in the $xy$-plane is the point where the line intersects the $y$-axis, represented by the point $(0, y)$. Substituting $0$ for $x$ in the equation $27x + 33y = 132$ yields $27(0) + 33y = 132$, or $33y = 132$. Dividing both sides of this equation by $33$ yields $y = 4$. Therefore, if the graph of $27x + 33y = 297$ is shifted down $5$ units, the $y$-intercept of the resulting graph is $(0, 4)$.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect. This is the $y$-intercept of the graph of $27x + 33y = 297$ shifted up, not down, $5$ units.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '99ea3715' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. An equation defining a line in the $xy$-plane can be written in the form $y = mx + b$, where $m$ represents the slope and $(0, b)$ represents the $y$-intercept of the line. It's given that line $t$ passes through the point $(0, 9)$; therefore, $b = 9$. The slope, $m$, of a line can be found using any two points on the line, $(x_1, y_1)$ and $(x_2, y_2)$, and the slope formula $m = \frac{y_2 - y_1}{x_2 - x_1}$. Substituting $(0, 9)$ and $(1, 17)$ for $(x_1, y_1)$ and $(x_2, y_2)$, respectively, in the slope formula yields $m = \frac{17 - 9}{1 - 0}$, or $m = 8$. Substituting $8$ for $m$ and $9$ for $b$ in the equation $y = mx + b$ yields $y = 8x + 9$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'd7c8ba0b' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The equation that defines line $t$ in the $xy$-plane can be written in slope-intercept form $y = mx + b$, where $m$ is the slope of line $t$ and $(0, b)$ is its $y$-intercept. It's given that line $t$ has a slope of $-\frac{1}{3}$. Therefore, $m = -\frac{1}{3}$. Substituting $-\frac{1}{3}$ for $m$ in the equation $y = mx + b$ yields $y = -\frac{1}{3}x + b$, or $y = -\frac{x}{3} + b$. It's also given that line $t$ passes through the point $(9, 10)$. Substituting $9$ for $x$ and $10$ for $y$ in the equation $y = -\frac{x}{3} + b$ yields $10 = -\frac{9}{3} + b$, or $10 = -3 + b$. Adding $3$ to both sides of this equation yields $13 = b$. Substituting $13$ for $b$ in the equation $y = -\frac{x}{3} + b$ yields $y = -\frac{x}{3} + 13$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect. This equation defines a line that has a slope of $9$, not $-\frac{1}{3}$, and passes through the point $(0, 10)$, not $(9, 10)$.

Choice C is incorrect. This equation defines a line that passes through the point $(0, 10)$, not $(9, 10)$.$EXPL$ WHERE id = '9f3cb472' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $46$. It's given that a chemist combines water and acetic acid to make a mixture with a volume of $56$ milliliters (mL) and that the volume of acetic acid in the mixture is $10$ mL. Let $x$ represent the volume of water, in mL, in the mixture. The equation $x + 10 = 56$ represents this situation. Subtracting $10$ from both sides of this equation yields $x = 46$. Therefore, the volume of water, in mL, in the mixture is $46$.$EXPL$ WHERE id = 'c5e38487' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $49$. It's given that the equation $7g + 7b = 840$ represents the number of blue tiles, $b$, and the number of green tiles, $g$, an artist needs for an $840$-square-inch tile project. It's also given that the artist needs $71$ blue tiles for the project. Substituting $71$ for $b$ in the equation $7g + 7b = 840$ yields $7g + 7(71) = 840$, or $7g + 497 = 840$. Subtracting $497$ from both sides of this equation yields $7g = 343$. Dividing both sides of this equation by $7$ yields $g = 49$. Therefore, the artist needs $49$ green tiles for the project.$EXPL$ WHERE id = '7625073d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that a certain township consists of a $5$-hectare industrial park and a $24$-hectare neighborhood and that the total number of trees in the township is $4,529$. It's also given that the equation $5x + 24y = 4,529$ represents this situation. Since the total number of trees for a given area can be determined by taking the size of the area, in hectares, times the average number of trees per hectare, the best interpretation of $5x$ is the number of trees in the industrial park and the best interpretation of $24y$ is the number of trees in the neighborhood. Since $5$ is the size of the industrial park, in hectares, the best interpretation of $x$ is the average number of trees per hectare in the industrial park.

Choice B is incorrect and may result from conceptual errors.

Choice C is incorrect and may result from conceptual errors.

Choice D is incorrect and may result from conceptual errors.$EXPL$ WHERE id = '3c03cbd8' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $.25$. It's given that the topsoil and crushed stone Isabel ordered for her garden cost a total of \$641. It's also given that the equation $24.5x + 24.75y = 641$ represents the relationship between the number of cubic yards of topsoil, $x$, and the number of tons of crushed stone, $y$, that Isabel ordered. Since $x$ represents the number of cubic yards of topsoil ordered, $24.5x$ represents the total cost, in dollars, of the topsoil, and the cost per cubic yard of topsoil is \$24.50. Similarly, since $y$ represents the number of tons of crushed stone ordered, $24.75y$ represents the total cost, in dollars, of crushed stone ordered, and the cost per ton of crushed stone is \$24.75. Therefore, a ton of crushed stone cost Isabel \$$24.75 - 24.50$, or $0.25$, more dollars than a cubic yard of topsoil. Note that $.25$ and $1/4$ are examples of ways to enter a correct answer.$EXPL$ WHERE id = '1087f6c4' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that line $k$ is defined by $y = \frac{17x}{7} + 4$. For an equation of a line written in the form $y = mx + b$, $m$ is the slope of the line and $b$ is the $y$-coordinate of the $y$-intercept of the line. It follows that the slope of line $k$ is $\frac{17}{7}$. It's also given that line $j$ is parallel to line $k$ in the $xy$-plane. Since parallel lines have equal slopes, line $j$ also has a slope of $\frac{17}{7}$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect. This is the $y$-coordinate of the $y$-intercept of line $k$, not the slope of line $j$.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '0451d754' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that the graph in the $xy$-plane models the possible combinations of length $x$, in meters (m), and width $y$, in meters, for a rectangle with a perimeter of $36$ m. Since $x$ represents the length, in meters, and $y$ represents the width, in meters, the point $(8, 10)$ in the $xy$-plane represents a rectangle whose length is $8$ m and whose width is $10$ m.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect. This is an interpretation of the point $(10, 8)$, not $(8, 10)$.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '9b0a4eae' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that line $r$ is perpendicular to line $p$ in the $xy$-plane. This means that the slope of line $r$ is the negative reciprocal of the slope of line $p$. If the equation for line $p$ is rewritten in slope-intercept form $y = mx + b$, where $m$ and $b$ are constants, then $m$ is the slope of the line and $(0, b)$ is its $y$-intercept. Subtracting $18x$ from both sides of the equation $2y + 18x = 9$ yields $2y = -18x + 9$. Dividing both sides of this equation by $2$ yields $y = -9x + \frac{9}{2}$. It follows that the slope of line $p$ is $-9$. The negative reciprocal of a number is $-1$ divided by the number. Therefore, the negative reciprocal of $-9$ is $\frac{-1}{-9}$, or $\frac{1}{9}$. Thus, the slope of line $r$ is $\frac{1}{9}$.

Choice A is incorrect. This is the slope of line $p$, not line $r$.

Choice B is incorrect. This is the reciprocal, not the negative reciprocal, of the slope of line $p$.

Choice D is incorrect. This is the negative, not the negative reciprocal, of the slope of line $p$.$EXPL$ WHERE id = '01682aa5' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{3}{17}$. It's given that line $j$ is perpendicular to line $k$ in the $xy$-plane. This means that the slope of line $j$ is the negative reciprocal of the slope of line $k$. The equation of line $k$, $y = -\frac{17}{3}x + 5$, is written in slope-intercept form $y = mx + b$, where $m$ is the slope of the line and $b$ is the $y$-coordinate of the $y$-intercept of the line. It follows that the slope of line $k$ is $-\frac{17}{3}$. The negative reciprocal of a number is $-1$ divided by the number. Therefore, the negative reciprocal of $-\frac{17}{3}$ is $\frac{-1}{-\frac{17}{3}}$, or $\frac{3}{17}$. Thus, the slope of line $j$ is $\frac{3}{17}$. Note that $3/17$, $.1764$, $.1765$, and $0.176$ are examples of ways to enter a correct answer.$EXPL$ WHERE id = '002dba45' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The $x$-intercept of a graph in the $xy$-plane is the point on the graph where $y = 0$. It's given that function $h$ is defined by $h(x) = 4x + 28$. Therefore, the equation representing the graph of $y = h(x)$ is $y = 4x + 28$. Substituting $0$ for $y$ in the equation $y = 4x + 28$ yields $0 = 4x + 28$. Subtracting $28$ from both sides of this equation yields $-28 = 4x$. Dividing both sides of this equation by $4$ yields $-7 = x$. Therefore, the $x$-intercept of the graph of $y = h(x)$ in the $xy$-plane is $(-7, 0)$. It's given that the $x$-intercept of the graph of $y = h(x)$ is $(a, 0)$. Therefore, $a = -7$. The $y$-intercept of a graph in the $xy$-plane is the point on the graph where $x = 0$. Substituting $0$ for $x$ in the equation $y = 4x + 28$ yields $y = 4(0) + 28$, or $y = 28$. Therefore, the $y$-intercept of the graph of $y = h(x)$ in the $xy$-plane is $(0, 28)$. It's given that the $y$-intercept of the graph of $y = h(x)$ is $(0, b)$. Therefore, $b = 28$. If $a = -7$ and $b = 28$, then the value of $a + b$ is $-7 + 28$, or $21$.

Choice B is incorrect. This is the value of $b$, not $a + b$.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect. This is the value of $-a + b$, not $a + b$.$EXPL$ WHERE id = '548a4929' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $2.6$. According to the model, the head width, in millimeters, of a worker bumblebee can be estimated by adding $0.6$ to $4$ times the body weight, in grams, of the bee. Let $x$ represent the body weight, in grams, of a worker bumblebee and let $y$ represent the head width, in millimeters. Translating the verbal description of the model into an equation yields $y = 0.6 + 4x$. Substituting $0.5$ grams for $x$ in this equation yields $y = 0.6 + 4(0.5)$, or $y = 2.6$. Therefore, a worker bumblebee with a body weight of $0.5$ grams has an estimated head width of $2.6$ millimeters. Note that $2.6$ and $\frac{13}{5}$ are examples of ways to enter a correct answer.$EXPL$ WHERE id = 'e62cfe5f' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $67$. It's given that $f(5) = 32$. Therefore, for the given function $f$, when $x = 5$, $f(x) = 32$. Substituting $5$ for $x$ and $32$ for $f(x)$ in the given function $f(x) = 4x + k(x - 1)$ yields $32 = 4(5) + k(5 - 1)$, or $32 = 20 + 4k$. Subtracting $20$ from each side of this equation yields $12 = 4k$. Dividing each side of this equation by $4$ yields $k = 3$. Substituting $3$ for $k$ in the given function $f(x) = 4x + k(x - 1)$ yields $f(x) = 4x + 3(x - 1)$, which is equivalent to $f(x) = 4x + 3x - 3$, or $f(x) = 7x - 3$. Substituting $10$ for $x$ into this equation yields $f(10) = 7(10) - 3$, or $f(10) = 67$. Therefore, the value of $f(10)$ is $67$.$EXPL$ WHERE id = 'e3cf671f' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. For the given linear function $f$, $f(x)$ must equal $39$ for all values of $x$. Of the given choices, only choice B gives three values of $x$ and their corresponding values of $f(x)$ for the given linear function $f$.

Choice A is incorrect and may result from conceptual errors.

Choice C is incorrect and may result from conceptual errors.

Choice D is incorrect and may result from conceptual errors.$EXPL$ WHERE id = 'a5834ea4' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. In the $xy$-plane, an equation of the graph of a linear function can be written in the form $f(x) = mx + b$, where $m$ represents the slope and $(0, b)$ represents the $y$-intercept of the graph of $y = f(x)$. It's given that the graph of the linear function $f$, where $y = f(x)$, in the $xy$-plane contains the point $(0, 3)$. Thus, $b = 3$. The slope of the graph of a line containing any two points $(x_1, y_1)$ and $(x_2, y_2)$ can be found using the slope formula, $m = \frac{y_2 - y_1}{x_2 - x_1}$. Since it's given that the graph of the linear function $f$ contains the points $(0, 3)$ and $(7, 31)$, it follows that the slope of the graph of the line containing these points is $m = \frac{31 - 3}{7 - 0}$, or $m = 4$. Substituting $4$ for $m$ and $3$ for $b$ in $f(x) = mx + b$ yields $f(x) = 4x + 3$.

Choice A is incorrect. This function represents a graph with a slope of $28$ and a $y$-intercept of $(0, 34)$.

Choice B is incorrect. This function represents a graph with a slope of $3$ and a $y$-intercept of $(0, 38)$.

Choice D is incorrect. This function represents a graph with a slope of $7$ and a $y$-intercept of $(0, 3)$.$EXPL$ WHERE id = '7e3f8363' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $241$. For a certain animal, it's given that a model predicts the animal weighed $241$ pounds when it was born and gained $3$ pounds per day in its first year of life. It's also given that this model is defined by an equation in the form $f(x) = a + bx$, where $f(x)$ is the predicted weight, in pounds, of the animal $x$ days after it was born, and $a$ and $b$ are constants. It follows that $a$ represents the predicted weight, in pounds, of the animal when it was born and $b$ represents the predicted rate of weight gain, in pounds per day, in its first year of life. Thus, the value of $a$ is $241$.$EXPL$ WHERE id = 'c1bd5301' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The $x$-intercept of the line with equation $y = 120 - 25x$ can be found by substituting $0$ for $y$ and finding the value of $x$. When $y = 0$, $x = 4.8$, so the $x$-intercept is at $(4.8, 0)$. Since $y$ represents the number of tons of cargo remaining to be moved $x$ hours after the team started working, it follows that the $x$-intercept refers to the team having no cargo remaining to be moved after $4.8$ hours. In other words, the team will have moved all of the cargo after about $4.8$ hours.

Choice B is incorrect and may result from incorrectly interpreting the value $4.8$. Choices C and D are incorrect and may result from misunderstanding the $x$-intercept. These statements are accurate but not directly relevant to the $x$-intercept.$EXPL$ WHERE id = '620fe971' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $7$. An equation of a line in the $xy$-plane can be written in the form $y = mx + b$, where $m$ is the slope of the line and $(0, b)$ is the $y$-intercept of the line. It's given that line $k$ has a slope of $5$ and a $y$-intercept of $(0, -35)$. Therefore, $m = 5$ and $b = -35$. Substituting $5$ for $m$ and $-35$ for $b$ in the equation $y = mx + b$ yields $y = 5x - 35$. The $x$-intercept of a line in the $xy$-plane is the point where the line intersects the $x$-axis, which is a point with a $y$-coordinate of $0$. Substituting $0$ for $y$ in the equation $y = 5x - 35$ yields $0 = 5x - 35$. Adding $35$ to both sides of this equation yields $35 = 5x$. Dividing both sides of this equation by $5$ yields $7 = x$. Therefore, the $x$-coordinate of the $x$-intercept of line $k$ is $7$.$EXPL$ WHERE id = '17d80dc3' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that the pressure exerted on a scuba diver at sea level is $14.70$ pounds per square inch (psi). It's also given that for each foot the scuba diver descends below sea level, the pressure exerted on the scuba diver increases by $0.44$ psi. The total pressure, in psi, exerted on the scuba diver at $x$ feet below sea level can be represented by the expression $0.44x + 14.70$. Substituting $105$ for $x$ in this expression yields $0.44(105) + 14.70$, or $60.90$. Therefore, the total pressure exerted on the scuba diver at $105$ feet below sea level is $60.90$ psi.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect. This is the pressure, in psi, exerted on the scuba diver at sea level, not at $105$ feet below sea level.

Choice D is incorrect. This is the rate by which the pressure, in psi, exerted on the scuba diver increases for each foot the scuba diver descends below sea level.$EXPL$ WHERE id = '1c29bfd1' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The given function $f$ is a linear function. Therefore, the graph of $y = f(x)$ in the $xy$-plane has one $x$-intercept at the point $(k, 0)$, where $k$ is a constant. Substituting $0$ for $f(x)$ and $k$ for $x$ in the given function yields $0 = 7k - 84$. Adding $84$ to both sides of this equation yields $84 = 7k$. Dividing both sides of this equation by $7$ yields $12 = k$. Therefore, the $x$-intercept of the graph of $y = f(x)$ in the $xy$-plane is $(12, 0)$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'e470e19d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The average time $t$, in minutes, it takes Carly to travel a certain distance $d$, in kilometers, is given in the table. This linear relationship can be represented by an equation in the form $t = ad + b$, where $a$ and $b$ are constants. The table shows that it takes Carly an average time of $8$ minutes to travel $0.32$ kilometers. Substituting $8$ for $t$ and $0.32$ for $d$ in the equation $t = ad + b$ yields $8 = 0.32a + b$. Subtracting $0.32a$ from both sides of this equation yields $8 - 0.32a = b$. The table also shows that it takes Carly an average time of $14$ minutes to travel $0.56$ kilometers. Substituting $14$ for $t$ and $0.56$ for $d$ in the equation $t = ad + b$ yields $14 = 0.56a + b$. Subtracting $0.56a$ from both sides of this equation yields $14 - 0.56a = b$. Substituting $8 - 0.32a$ for $b$ in this equation yields $14 - 0.56a = 8 - 0.32a$. Subtracting $8$ from both sides of this equation yields $6 - 0.56a = -0.32a$. Adding $0.56a$ to both sides of this equation yields $6 = 0.24a$. Dividing both sides of this equation by $0.24$ yields $25 = a$. Substituting $25$ for $a$ in the equation $8 = 0.32a + b$ yields $8 = 0.32(25) + b$, or $8 = 8 + b$. Subtracting $8$ from both sides of this equation yields $0 = b$. Substituting $25$ for $a$ and $0$ for $b$ in the equation $t = ad + b$ yields $t = 25d + 0$, or $t = 25d$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'af711d1b' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $11$. It's given that $f(x)$ is defined by the equation $f(x) = mx - 28$, where $m$ is a constant. It's also given in the table that when $x = 10$, $f(x) = 82$. Substituting $10$ for $x$ and $82$ for $f(x)$ in the equation $f(x) = mx - 28$ yields $82 = m(10) - 28$. Adding $28$ to both sides of this equation yields $110 = 10m$. Dividing both sides of this equation by $10$ yields $11 = m$. Therefore, the value of $m$ is $11$.$EXPL$ WHERE id = 'f7e39fe9' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The given graph is a line, and the slope of a line is defined as the change in the value of $y$ for each increase in the value of $x$ by $1$. It's given that $y$ represents the total cost, in dollars, and that $x$ represents the number of games. Therefore, the change in the value of $y$ for each increase in the value of $x$ by $1$ represents the change in total cost, in dollars, for each increase in the number of games by $1$. In other words, the slope represents the cost, in dollars, per game. The graph shows that when the value of $x$ increases from $0$ to $1$, the value of $y$ increases from $100$ to $125$. It follows that the slope is $25$, or the cost per game is \$25. Thus, the best interpretation of the slope of the graph is that each game costs \$25.

Choice B is incorrect. This is an interpretation of the $y$-intercept of the graph rather than the slope of the graph.

Choice C is incorrect. The slope of the graph is the cost per game, not the cost of the video game system.

Choice D is incorrect. Each game costs \$25, not \$100.$EXPL$ WHERE id = '5cf1bbc9' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $2,850$. It's given that the function $f(x) = 45x + 600$ gives the monthly fee, in dollars, a facility charges to keep $x$ crates in storage. Substituting $50$ for $x$ in this function yields $f(50) = 45(50) + 600$, or $f(50) = 2,850$. Therefore, the monthly fee, in dollars, the facility charges to keep $50$ crates in storage is $2,850$.$EXPL$ WHERE id = 'c81f1c2f' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $45$. It's given that $h(0) = 45$. Therefore, for the given function $h$, when $x = 0$, $h(x) = 45$. Substituting $0$ for $x$ and $45$ for $h(x)$ in the given function, $h(x) = x + b$, yields $45 = 0 + b$, or $45 = b$. Therefore, the value of $b$ is $45$.$EXPL$ WHERE id = '0d5495a6' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. An equation that defines a linear function $f$ can be written in the form $f(x) = mx + b$, where $m$ represents the slope and $b$ represents the $y$-intercept, $(0, b)$, of the line of $y = f(x)$ in the $xy$-plane. The function $f(x) = -5x + 30$ is linear. Therefore, the graph of the given function $y = f(x)$ in the $xy$-plane has a $y$-intercept of $(0, 30)$. It's given that $f(x)$ gives the approximate volume, in fluid ounces, of juice Caleb had remaining after making $x$ popsicles. It follows that the $y$-intercept of $(0, 30)$ means that Caleb had approximately $30$ fluid ounces of juice remaining after making $0$ popsicles. In other words, Caleb had approximately $30$ fluid ounces of juice when he began to make the popsicles.

Choice A is incorrect. This is an interpretation of the slope, rather than the $y$-intercept, of the graph of $y = f(x)$ in the $xy$-plane.

Choice B is incorrect and may result from conceptual errors.

Choice D is incorrect and may result from conceptual errors.$EXPL$ WHERE id = '3e9eaffc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. In the $xy$-plane, the graph of a linear function can be written in the form $f(x) = mx + b$, where $m$ represents the slope and $(0, b)$ represents the $y$-intercept of the graph of $y = f(x)$. It's given that the graph of the linear function $f$, where $y = f(x)$, in the $xy$-plane contains the point $(0, 2)$. Thus, $b = 2$. The slope of the graph of a line containing any two points $(x_1, y_1)$ and $(x_2, y_2)$ can be found using the slope formula, $m = \frac{y_2 - y_1}{x_2 - x_1}$. Since it's given that the graph of the linear function $f$ contains the points $(0, 2)$ and $(8, 34)$, it follows that the slope of the graph of the line containing these points is $m = \frac{34 - 2}{8 - 0}$, or $m = 4$. Substituting $4$ for $m$ and $2$ for $b$ in $f(x) = mx + b$ yields $f(x) = 4x + 2$.

Choice A is incorrect. This function represents a graph with a slope of $2$ and a $y$-intercept of $(0, 42)$.

Choice B is incorrect. This function represents a graph with a slope of $32$ and a $y$-intercept of $(0, 36)$.

Choice D is incorrect. This function represents a graph with a slope of $8$ and a $y$-intercept of $(0, 2)$.$EXPL$ WHERE id = 'a775af14' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that there is a linear relationship between the number of cars, $c$, on a commuter train and the maximum number of passengers and crew, $p$, that the train can carry. It follows that this relationship can be represented by an equation of the form $p = mc + b$, where $m$ is the rate of change of $p$ in this relationship and $b$ is a constant. The rate of change of $p$ in this relationship can be calculated by dividing the difference in any two values of $p$ by the difference in the corresponding values of $c$. Using two pairs of values given in the table, the rate of change of $p$ in this relationship is $\frac{284 - 174}{5 - 3}$, or $55$. Substituting $55$ for $m$ in the equation $p = mc + b$ yields $p = 55c + b$. The value of $b$ can be found by substituting any value of $c$ and its corresponding value of $p$ for $c$ and $p$, respectively, in this equation. Substituting $10$ for $c$ and $559$ for $p$ yields $559 = 55(10) + b$, or $559 = 550 + b$. Subtracting $550$ from both sides of this equation yields $9 = b$. Substituting $9$ for $b$ in the equation $p = 55c + b$ yields $p = 55c + 9$. Subtracting $9$ from both sides of this equation yields $p - 9 = 55c$. Subtracting $p$ from both sides of this equation yields $-9 = 55c - p$, or $55c - p = -9$.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '9551cd91' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $774$. It's given that Brian saves $\frac{2}{5}$ of the \$215 he earns each week from his job. Therefore, Brian saves $\left(\frac{2}{5}\right)(215)$ dollars, or \$86, per week. If Brian continues to save at this rate of \$86 per week for $9$ weeks, then he will save a total of $(9)(86)$, or $774$, dollars.$EXPL$ WHERE id = 'ebd457f4' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that the graph of the linear function $h$, where $y = h(x)$, passes through the points $(7, 21)$ and $(9, 25)$ in the $xy$-plane. An equation defining $h$ can be written in the form $y = mx + b$, where $y = h(x)$, $m$ represents the slope of the graph in the $xy$-plane, and $b$ represents the $y$-coordinate of the $y$-intercept of the graph. The slope can be found using any two points, $(x_1, y_1)$ and $(x_2, y_2)$, and the formula $m = \frac{(y_2 - y_1)}{(x_2 - x_1)}$. Substituting $(7, 21)$ and $(9, 25)$ for $(x_1, y_1)$ and $(x_2, y_2)$, respectively, in the slope formula yields $m = \frac{25 - 21}{9 - 7}$, which is equivalent to $m = \frac{4}{2}$, or $m = 2$. Substituting $2$ for $m$ and $(7, 21)$ for $(x, y)$ in the equation $y = mx + b$ yields $21 = (2)(7) + b$, or $21 = 14 + b$. Subtracting $14$ from each side of this equation yields $7 = b$. Substituting $2$ for $m$ and $7$ for $b$ in the equation $y = mx + b$ yields $y = 2x + 7$. Since $y = h(x)$, it follows that the equation that defines $h$ is $h(x) = 2x + 7$.

Choice A is incorrect. For this function, the graph of $y = h(x)$ in the $xy$-plane would pass through $(7, 0)$, not $(7, 21)$, and $(9, 1)$, not $(9, 25)$.

Choice C is incorrect. For this function, the graph of $y = h(x)$ in the $xy$-plane would pass through $(7, 70)$, not $(7, 21)$, and $(9, 84)$, not $(9, 25)$.

Choice D is incorrect. For this function, the graph of $y = h(x)$ in the $xy$-plane would pass through $(7, 88)$, not $(7, 21)$, and $(9, 106)$, not $(9, 25)$.$EXPL$ WHERE id = '6c5c2a81' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that the boiling point of water at sea level is $212$°F and that for every $550$ feet above sea level, the boiling point of water is lowered by about $1$°F. Therefore, the change in the boiling point of water $x$ feet above sea level is represented by the expression $-\frac{x}{550}$. Adding this expression to the boiling point of water at sea level gives the equation for the boiling point $B$ of water, in °F, $x$ feet above sea level: $B = -\frac{x}{550} + 212$, or $B = 212 - \frac{x}{550}$.

Choices A and B are incorrect and may result from using the boiling point of water at sea level as the rate of change and the rate of change as the initial boiling point of water at sea level. Choice C is incorrect and may result from representing the change in the boiling point of water as an increase rather than a decrease.$EXPL$ WHERE id = 'dae126d7' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The value of $f(9) - f(1)$ can be calculated by finding the values of $f(9)$ and $f(1)$. The value of $f(9)$ can be found by substituting $9$ for $x$ in the given function: $f(9) = \frac{(9 + 7)}{4}$. This equation can be rewritten as $f(9) = \frac{16}{4}$, or $4$. Then, the value of $f(1)$ can be found by substituting $1$ for $x$ in the given function: $f(1) = \frac{(1 + 7)}{4}$. This equation can be rewritten as $f(1) = \frac{8}{4}$, or $2$. Therefore, $f(9) - f(1) = 4 - 2$, which is equivalent to $2$.

Choices A, C, and D are incorrect and may result from incorrectly substituting values of $x$ in the given function or making computational errors.$EXPL$ WHERE id = '271f7e3f' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. A linear function has a constant rate of change, and any two rows of the table shown can be used to calculate this rate. From the first row to the second, the value of $x$ is increased by $2$ and the value of $f(x)$ is increased by $6 = 4 - (-2)$. So the values of $f(x)$ increase by $3$ for every increase of $1$ in the value of $x$. Since $f(2) = 4$, it follows that $f(2 + 1) = 4 + 3 = 7$. Therefore, $f(3) = 7$.

Choice A is incorrect. This is the third $x$-value in the table, not $f(3)$. Choices C and D are incorrect and may result from errors when calculating the function's rate of change.$EXPL$ WHERE id = 'c651cc56' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. A linear function can be written in the form $f(x) = mx + b$, where m is the slope and b is the y-coordinate of the y-intercept of the line. The slope of the graph can be found using the formula $m = \frac{y_2 - y_1}{x_2 - x_1}$. Substituting the values of the given points into this formula yields $m = \frac{-5 - 3}{4 - (-2)}$ or $m = \frac{-8}{6}$, which simplifies to $m = -\frac{4}{3}$. Only choice C shows an equation with this slope.

Choices A, B, and D are incorrect and may result from computation errors or misinterpreting the given information.$EXPL$ WHERE id = 'c22b5f25' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The line passes through the origin. Therefore, this is a relationship of the form $d = km$, where k is a constant representing the slope of the graph. To find the value of k, choose a point $(m,d)$ on the graph of the line other than the origin and substitute the values of m and d into the equation. For example, if the point $(2,4)$ is chosen, then $4 = k(2)$, and $k = 2$. Therefore, the equation of the line is $d = 2m$.

Choice B is incorrect and may result from calculating the slope of the line as the change in time over the change in distance traveled instead of the change in distance traveled over the change in time. Choices C and D are incorrect because each of these equations represents a line with a d-intercept of 2. However, the graph shows a line with a d-intercept of 0.$EXPL$ WHERE id = '11e1ab81' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is 3500. The given information includes a cost, \$800, to produce 100 shirts. Substituting $c(x) = 800$ and $x = 100$ into the given equation yields $800 = m \cdot 100 + 500$. Subtracting 500 from both sides of the equation yields $300 = m \cdot 100$. Dividing both sides of this equation by 100 yields $3 = m$. Substituting the value of m into the given equation yields $c(x) = 3x + 500$. Substituting 1000 for x in this equation and solving for $c(x)$ gives the cost of 1000 shirts: $3(1000) + 500$, or 3500.$EXPL$ WHERE id = '4fe4fd7c' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that the function $f(x) = 55.20 - 0.16x$ gives the estimated surface water temperature, in degrees Celsius, of a body of water on the $x$th day of the year. Substituting $326$ for $x$ in the given function yields $f(326) = 55.20 - 0.16(326)$, which is equivalent to $f(326) = 55.20 - 52.16$, or $f(326) = 3.04$. Therefore, the estimated surface water temperature, in degrees Celsius, of this body of water on the $326$th day of the year is $3.04$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect. This is the rate of change, in degrees Celsius per day, of the estimated surface water temperature.

Choice D is incorrect. This is the change, in degrees Celsius, in the estimated surface water temperature over $326$ days.$EXPL$ WHERE id = '2f34cd1c' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $257$. It's given that a linear model estimates the population of a city from $1991$ to $2015$. Since the population can be estimated using a linear model, it follows that there is a constant rate of change for the model. It's also given that the model estimates the population was $57$ thousand in $1991$, $224$ thousand in $2011$, and $x$ thousand in $2015$. The change in the population between $2011$ and $1991$ is $224 - 57$, or $167$, thousand. The change in the number of years between $2011$ and $1991$ is $2011 - 1991$, or $20$, years. Dividing $167$ by $20$ gives $167/20$, or $8.35$, thousand per year. Thus, the change in population per year from $1991$ to $2015$ estimated by the model is $8.35$ thousand. The change in the number of years between $2015$ and $2011$ is $2015 - 2011$, or $4$, years. Multiplying the change in population per year by the change in number of years yields the increase in population from $2011$ to $2015$ estimated by the model: $(8.35)(4)$, or $33.4$, thousand. Adding the change in population from $2011$ to $2015$ estimated by the model to the estimated population in $2011$ yields the estimated population in $2015$. Thus, the estimated population in $2015$ is $33.4 + 224$, or $257.4$, thousand. Therefore to the nearest whole number, the value of $x$ is $257$.$EXPL$ WHERE id = '3122fc7b' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Since $f$ is a linear function, it can be defined by an equation of the form $f(x) = ax + b$, where $a$ and $b$ are constants. It's given that $f(0) = 8$. Substituting $0$ for $x$ and $8$ for $f(x)$ in the equation $f(x) = ax + b$ yields $8 = a(0) + b$, or $8 = b$. Substituting $8$ for $b$ in the equation $f(x) = ax + b$ yields $f(x) = ax + 8$. It's given that $f(1) = 12$. Substituting $1$ for $x$ and $12$ for $f(x)$ in the equation $f(x) = ax + 8$ yields $12 = a(1) + 8$, or $12 = a + 8$. Subtracting $8$ from both sides of this equation yields $a = 4$. Substituting $4$ for $a$ in the equation $f(x) = ax + 8$ yields $f(x) = 4x + 8$. Therefore, an equation that defines $f$ is $f(x) = 4x + 8$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '23dedddd' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that $f(x) = 2x + 244$ represents the perimeter, in $\text{centimeters}$ $(\text{cm})$, of a rectangle with a length of $x$ $\text{cm}$ and a fixed width. If $w$ represents a fixed width, in $\text{cm}$, then the perimeter, in $\text{cm}$, of a rectangle with a length of $x$ $\text{cm}$ and a fixed width of $w$ $\text{cm}$ can be given by the function $f(x) = 2x + 2w$. Therefore, $2x + 2w = 2x + 244$. Subtracting $2x$ from both sides of this equation yields $2w = 244$. Dividing both sides of this equation by $2$ yields $w = 122$. Therefore, the width, in $\text{cm}$, of the rectangle is $122$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'c8fb6bcb' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $9$. The $y$-intercept of the graph of $y = f(x)$ in the $xy$-plane is the point where the graph of $y = f(x)$ crosses the $y$-axis, which occurs at $x = 0$. It's given that the function $f$ is defined by $f(x) = -9x + 9$. Substituting $0$ for $x$ and $y$ for $f(x)$ in this equation yields $y = -9(0) + 9$, or $y = 9$. It follows that $y = 9$ when $x = 0$ and that the $y$-intercept of the graph of $y = f(x)$ in the $xy$-plane is $(0, 9)$. Therefore, the $y$-coordinate of the $y$-intercept of the graph of $y = f(x)$ in the $xy$-plane is $9$.$EXPL$ WHERE id = 'a91a2b75' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that the function $w$ models the volume of liquid, in milliliters, in a container $t$ seconds after it begins draining from a hole at the bottom. The given function $w(t) = 300 - 4t$ can be rewritten as $w(t) = -4t + 300$. Thus, for each increase of $t$ by $1$, the value of $w(t)$ decreases by $4(1)$, or $4$. Therefore, the predicted volume, in milliliters, draining from the container each second is $4$ milliliters.

Choice A is incorrect. This is the amount of liquid, in milliliters, in the container before the liquid begins draining.

Choice B is incorrect and may result from conceptual errors.

Choice C is incorrect and may result from conceptual errors.$EXPL$ WHERE id = '56dc8045' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $39$. It's given that for the linear function $j$, $m$ is a constant and $j(12) = 18$. Substituting $12$ for $x$ and $18$ for $j(x)$ in the given equation yields $18 = m(12) + 144$. Subtracting $144$ from both sides of this equation yields $-126 = m(12)$. Dividing both sides of this equation by $12$ yields $-10.5 = m$. Substituting $-10.5$ for $m$ in the given equation, $j(x) = mx + 144$, yields $j(x) = -10.5x + 144$. Substituting $10$ for $x$ in this equation yields $j(10) = (-10.5)(10) + 144$, or $j(10) = 39$. Therefore, the value of $j(10)$ is $39$.$EXPL$ WHERE id = 'c01f4a95' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. An equation defining $h$ can be written in the form $y = mx + b$, where $m$ represents the slope of the graph of $y = h(x)$ in the $xy$-plane, and $b$ represents the $y$-coordinate of the $y$-intercept of the graph. It's given that $h(28) = 15$ and $h(26) = 22$. It follows that the points $(28, 15)$ and $(26, 22)$ are on the graph of $y = h(x)$ in the $xy$-plane. The slope can be found by using any two points, $(x_1, y_1)$ and $(x_2, y_2)$, and the formula $m = \frac{y_2 - y_1}{x_2 - x_1}$. Substituting $(28, 15)$ and $(26, 22)$ for $(x_1, y_1)$ and $(x_2, y_2)$, respectively, in the slope formula yields $m = \frac{22 - 15}{26 - 28}$, or $m = -\frac{7}{2}$. Substituting $-\frac{7}{2}$ for $m$ and $(28, 15)$ for $(x, y)$ in the equation $y = mx + b$ yields $15 = (-\frac{7}{2})(28) + b$, or $15 = -98 + b$. Adding $98$ to both sides of this equation yields $113 = b$. Substituting $-\frac{7}{2}$ for $m$ and $113$ for $b$ in the equation $y = mx + b$ yields $y = -\frac{7}{2}x + 113$. Since $y = h(x)$, it follows that the equation that defines $h$ is $h(x) = -\frac{7}{2}x + 113$.

Choice A is incorrect. For this function, $h(26) = \frac{109}{7}$, not $h(26) = 22$.

Choice B is incorrect. For this function, $h(28) = 105$, not $h(28) = 15$, and $h(26) = \frac{739}{7}$, not $h(26) = 22$.

Choice C is incorrect. For this function, $h(28) = -75$, not $h(28) = 15$, and $h(26) = -68$, not $h(26) = 22$.$EXPL$ WHERE id = '4b0c156b' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The relationship between x food calories and k kilojoules can be modeled as a proportional relationship. Let $(x_1,k_1)$ and $(x_2,k_2)$ represent the values in the first two rows in the table: $(4.0,16.7)$ and $(9.0,37.7)$. The rate of change, or $\frac{(k_2-k_1)}{(x_2-x_1)}$, is $\frac{21}{5} = 4.2$; therefore, the equation that best represents the relationship between x and k is $k = 4.2x$.

Choice A is incorrect and may be the result of calculating the rate of change using $\frac{(x_2-x_1)}{(k_2-k_1)}$. Choice C is incorrect because the number of kilojoules is greater than the number of food calories. Choice D is incorrect and may be the result of an error when setting up the equation.$EXPL$ WHERE id = '868fc236' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that there is a linear relationship between a plumber's hours of labor, $h$, and the plumber's total charge $f(h)$, in dollars. It follows that the relationship can be represented by an equation of the form $f(h) = mh + b$, where $m$ is the rate of change of the function $f$ and $b$ is a constant. The rate of change of $f$ can be calculated by dividing the difference in two values of $f(h)$ by the difference in the corresponding values of $h$. Based on the values given in the table, the rate of change of $f$ is $\frac{285-155}{3-1}$, or $65$. Substituting $65$ for $m$ in the equation $f(h) = mh + b$ yields $f(h) = 65h + b$. The value of $b$ can be found by substituting any value of $h$ and its corresponding value of $f(h)$ for $h$ and $f(h)$, respectively, in this equation. Substituting $1$ for $h$ and $155$ for $f(h)$ yields $155 = 65(1) + b$, or $155 = 65 + b$. Subtracting $65$ from both sides of this equation yields $90 = b$. Substituting $90$ for $b$ in the equation $f(h) = 65h + b$ yields $f(h) = 65h + 90$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '7e1bff94' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. An equation defining a linear function can be written in the form $g(x) = mx + b$, where $m$ is the slope and $(0, b)$ is the $y$-intercept of the graph of $y = g(x)$ in the $xy$-plane. It's given that the graph of $y = g(x)$ has a slope of $2$. Therefore, $m = 2$. It's also given that the graph of $y = g(x)$ passes through the point $(1, 14)$. It follows that when $x = 1$, $g(x) = 14$. Substituting $1$ for $x$, $14$ for $g(x)$, and $2$ for $m$ in the equation $g(x) = mx + b$ yields $14 = 2(1) + b$, or $14 = 2 + b$. Subtracting $2$ from each side of this equation yields $12 = b$. Therefore, $b = 12$. Substituting $2$ for $m$ and $12$ for $b$ in the equation $g(x) = mx + b$ yields $g(x) = 2x + 12$. Therefore, the equation that defines $g$ is $g(x) = 2x + 12$.

Choice A is incorrect. For this function, the graph of $y = g(x)$ in the $xy$-plane passes through the point $(1, 2)$, not $(1, 14)$.

Choice B is incorrect. For this function, the graph of $y = g(x)$ in the $xy$-plane passes through the point $(1, 4)$, not $(1, 14)$.

Choice D is incorrect. For this function, the graph of $y = g(x)$ in the $xy$-plane passes through the point $(1, 16)$, not $(1, 14)$.$EXPL$ WHERE id = '946ab892' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that $f(x) = \frac{x+15}{5}$ and $f(a) = 10$, where $a$ is a constant. Therefore, for the given function $f$, when $x = a$, $f(x) = 10$. Substituting $a$ for $x$ and $10$ for $f(x)$ in the given function $f$ yields $10 = \frac{a+15}{5}$. Multiplying both sides of this equation by $5$ yields $50 = a + 15$. Subtracting $15$ from both sides of this equation yields $35 = a$. Therefore, the value of $a$ is $35$.

Choice A is incorrect. This is the value of $a$ if $f(a) = 4$.

Choice B is incorrect. This is the value of $a$ if $f(a) = 5$.

Choice D is incorrect. This is the value of $a$ if $f(a) = 16$.$EXPL$ WHERE id = '0cadb20e' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The value of $f(2)$ can be found by substituting $2$ for $x$ in the given equation $f(x) = x + 7$, which yields $f(2) = 2 + 7$, or $f(2) = 9$. The value of $g(2)$ can be found by substituting $2$ for $x$ in the given equation $g(x) = 7x$, which yields $g(2) = 7(2)$, or $g(2) = 14$. The value of the expression $4f(2) - g(2)$ can be found by substituting the corresponding values into the expression, which gives $4(9) - 14$. This expression is equivalent to $36 - 14$, or $22$.

Choice A is incorrect. This is the value of $f(2) - g(2)$, not $4f(2) - g(2)$.

Choice B is incorrect and may result from calculating $4f(2)$ as $4(2) + 7$, rather than $4(2 + 7)$.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '042aa429' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that for the linear function $g$, the table shows four values of $x$ and their corresponding values of $g(x)$. It's also given that the function can be written as $g(x) = mx + b$, where $m$ and $b$ are constants. The table shows that when the value of $x$ is $1$, the corresponding value of $g(x)$ is $54$. Substituting $1$ for $x$ and $54$ for $g(x)$ in $g(x) = mx + b$ yields $54 = m(1) + b$ or, $54 = m + b$. Subtracting $b$ from both sides of this equation yields $54 - b = m$. The table also shows that when the value of $x$ is $2$, the corresponding value of $g(x)$ is $51$. Substituting $2$ for $x$ and $51$ for $g(x)$ in $g(x) = mx + b$ yields $51 = m(2) + b$, or $51 = 2m + b$. Substituting $54 - b$ for $m$ in this equation yields $51 = 2(54 - b) + b$. Applying the distributive property to the right-hand side of this equation yields $51 = 108 - 2b + b$, or $51 = 108 - b$. Subtracting $108$ from both sides of this equation yields $-57 = -b$. Dividing both sides of this equation by $-1$ yields $57 = b$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'b2fe7ab6' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that the function $g$ models the number of gallons that remain from a full gas tank in a car after driving $m$ miles. In the given function $g(m) = -0.05m + 12.1$, the coefficient of $m$ is $-0.05$. This means that for every increase in the value of $m$ by $1$, the value of $g(m)$ decreases by $0.05$. It follows that for each mile driven, there is a decrease of $0.05$ gallons of gasoline. Therefore, $0.05$ gallons of gasoline are used to drive each mile.

Choice B is incorrect and represents the number of gallons of gasoline in a full gas tank.

Choice C is incorrect and may result from conceptual errors.

Choice D is incorrect and may result from conceptual errors.$EXPL$ WHERE id = '1bc11c4e' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that for each point $(x, y)$ on the graph of the given equation, the x-coordinate represents the number of seconds after Sheila applied the brakes, and the y-coordinate represents the speed of Sheila's bicycle at that moment in time. For the graph of the equation, the y-coordinate of the x-intercept is $0$. Therefore, the x-coordinate of the x-intercept of the graph of the given equation represents the number of seconds it took from the time Sheila began applying the brakes until the bicycle came to a complete stop.

Choice A is incorrect. The speed of Sheila's bicycle before she applied the brakes is represented by the y-coordinate of the y-intercept of the graph of the given equation, not the x-coordinate of the x-intercept. Choice B is incorrect. The number of feet per second the speed of Sheila's bicycle decreased each second after Sheila applied the brakes is represented by the slope of the graph of the given equation, not the x-coordinate of the x-intercept. Choice D is incorrect and may result from misinterpreting x as the distance, in feet, traveled after applying the brakes, rather than the time, in seconds, after applying the brakes.$EXPL$ WHERE id = '113b938e' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The graph of a line in the $xy$-plane can be represented by the equation $y = mx + b$, where $m$ is the slope of the line and $(0, b)$ is the $y$-intercept. The slope of a line that passes through the points $(x_1, y_1)$ and $(x_2, y_2)$ can be calculated using the formula $m = \frac{y_2 - y_1}{x_2 - x_1}$. The line shown passes through the points $(-1, -2)$ and $(0, -4)$. Substituting $(-1, -2)$ and $(0, 4)$ for $(x_1, y_1)$ and $(x_2, y_2)$, respectively, in the formula $m = \frac{y_2 - y_1}{x_2 - x_1}$ yields $m = \frac{-4 - (-2)}{0 - (-1)}$, which is equivalent to $m = \frac{-2}{1}$, or $m = -2$. Since the line shown passes through the point $(0, -4)$, it follows that $b = -4$. Substituting $-2$ for $m$ and $-4$ for $b$ in the equation $y = mx + b$ yields $y = -2x - 4$. It's given that the graph shown is the graph of $y = f(x) - 11$. Substituting $-2x - 4$ for $y$ in the equation $y = f(x) - 11$ yields $-2x - 4 = f(x) - 11$. Adding $11$ to both sides of this equation yields $-2x + 7 = f(x)$. Therefore, the equation $f(x) = -2x + 7$ defines the linear function $f$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '295a41f0' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $3$. Substituting $5$ for $f(x)$ in the given function yields $5 = \frac{9}{7}x + \frac{8}{7}$. Multiplying each side of this equation by $7$ yields $7(5) = 7(\frac{9}{7}x + \frac{8}{7})$, or $35 = 9x + 8$. Subtracting $8$ from each side of this equation yields $27 = 9x$. Dividing each side of this equation by $9$ yields $3 = x$. Therefore, $f(x) = 5$ when the value of $x$ is $3$.$EXPL$ WHERE id = '1f0966db' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that the equation $y = 0.67x + 2.6$, where $20 \le x \le 110$, gives the predicted number of larvae, $y$, in a colony of ants if the colony has $x$ worker ants. If one of these colonies has $58$ worker ants, the predicted number of larvae in that colony can be found by substituting $58$ for $x$ in the given equation. Substituting $58$ for $x$ in the given equation yields $y = 0.67(58) + 2.6$, or $y = 41.46$. Of the given choices, $41$ is closest to the predicted number of larvae in the colony.

Choice B is incorrect. This is closest to the predicted number of larvae in a colony with $87$ worker ants.

Choice C is incorrect. This is closest to the number of worker ants for which the predicted number of larvae in a colony is $58$.

Choice D is incorrect. This is closest to the predicted number of larvae in a colony with $280$ worker ants.$EXPL$ WHERE id = '441558e7' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that the electrician charges a onetime fee plus an hourly rate. It's also given that the graph represents the total charge, in dollars, for $x$ hours of work. This graph shows a linear relationship in the $xy$-plane. Thus, the total charge $y$, in dollars, for $x$ hours of work can be represented as $y = mx + b$, where $m$ is the slope and $(0, b)$ is the $y$-intercept of the graph of the equation in the $xy$-plane. Since the given graph represents the total charge, in dollars, by an electrician for $x$ hours of work, it follows that its slope is $m$, or the electrician's hourly rate.

Choice B is incorrect. The electrician's onetime fee is represented by the $y$-coordinate of the $y$-intercept, not the slope, of the graph.

Choice C is incorrect and may result from conceptual errors.

Choice D is incorrect and may result from conceptual errors.$EXPL$ WHERE id = 'f0773a55' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that the relationship between $x$ and $y$ is linear. An equation representing a linear relationship can be written in the form $y = mx + b$, where $m$ is the slope and $b$ is the $y$-coordinate of the $y$-intercept of the graph of the relationship in the $xy$-plane. It's given that for every increase in the value of $x$ by $1$, the value of $y$ increases by $8$. The slope of a line can be expressed as the change in $y$ over the change in $x$. Thus, the slope, $m$, of the line representing this relationship can be expressed as $\frac{8}{1}$, or $8$. Substituting $8$ for $m$ in the equation $y = mx + b$ yields $y = 8x + b$. It's also given that when the value of $x$ is $2$, the value of $y$ is $18$. Substituting $2$ for $x$ and $18$ for $y$ in the equation $y = 8x + b$ yields $18 = 8(2) + b$, or $18 = 16 + b$. Subtracting $16$ from each side of this equation yields $2 = b$. Substituting $2$ for $b$ in the equation $y = 8x + b$ yields $y = 8x + 2$. Therefore, the equation $y = 8x + 2$ represents this relationship.

Choice A is incorrect. This equation represents a relationship where for every increase in the value of $x$ by $1$, the value of $y$ increases by $2$, not $8$, and when the value of $x$ is $2$, the value of $y$ is $22$, not $18$.

Choice B is incorrect. This equation represents a relationship where for every increase in the value of $x$ by $1$, the value of $y$ increases by $2$, not $8$, and when the value of $x$ is $2$, the value of $y$ is $12$, not $18$.

Choice D is incorrect. This equation represents a relationship where for every increase in the value of $x$ by $1$, the value of $y$ increases by $3$, not $8$, and when the value of $x$ is $2$, the value of $y$ is $32$, not $18$.$EXPL$ WHERE id = '53487897' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $2$. It's given that function $f$ is defined by $f(x) = 2x + 3$. Therefore, the equation representing the graph of $y = f(x)$ in the $xy$-plane is $y = 2x + 3$, and the graph is a line. For a linear equation in the form $y = mx + b$, $m$ represents the slope of the line. Since the value of $m$ in the equation $y = 2x + 3$ is $2$, the slope of the line defined by function $f$ is $2$. It's given that line $j$ is parallel to the line defined by function $f$. The slopes of parallel lines are equal. Therefore, the slope of line $j$ is also $2$.$EXPL$ WHERE id = '3ce92ce8' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $2$. The slope-intercept form of an equation for a line is $y = mx + b$, where $m$ is the slope and $b$ is the $y$-coordinate of the $y$-intercept. Two ordered pairs, $(x_1, y_1)$ and $(x_2, y_2)$, can be used to compute the slope using the formula $m = \frac{y_2 - y_1}{x_2 - x_1}$. It's given that $f(0) = 18$ and $f(1) = 20$; therefore, the two ordered pairs for this line are $(0, 18)$ and $(1, 20)$. Substituting these values for $(x_1, y_1)$ and $(x_2, y_2)$ gives $\frac{20 - 18}{1 - 0} = \frac{2}{1}$, or $2$.$EXPL$ WHERE id = '8a6de407' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It is given that the relationship between population and year is linear; therefore, the function that models the population $t$ years after 2000 is of the form $P(t) = mt + b$, where $m$ is the slope and $b$ is the population when $t = 0$. In the year 2000, $t = 0$. Therefore, $b = 862$. The slope is given by $m = \frac{P(10) - P(0)}{10 - 0} = \frac{846 - 862}{10 - 0} = \frac{-16}{10} = -1.6$. Therefore, $P(t) = -1.6t + 862$, which is equivalent to the equation in choice A.

Choice B is incorrect and may be the result of incorrectly calculating the slope as just the change in the value of $P$. Choice C is incorrect and may be the result of the same error as in choice B, in addition to incorrectly using $t$ to represent the year, instead of the number of years after 2000. Choice D is incorrect and may be the result of incorrectly using $t$ to represent the year instead of the number of years after 2000.$EXPL$ WHERE id = '41fdc0b8' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that the relationship between $x$ and $f(x)$ is linear. A linear function can be written in the form $f(x) = mx + b$, where $m$ is the slope and $b$ is the $y$-coordinate of the $y$-intercept of the graph of $y = f(x)$ in the $xy$-plane. Given two points on a line, $(x_1, y_1)$ and $(x_2, y_2)$, the slope of the line can be found using the slope formula $m = \frac{y_2 - y_1}{x_2 - x_1}$. It's given that the company's profit is \$220 when it sells $8$ items and the profit is \$320 when it sells $10$ items. Since $f(x)$ represents the company's profit, in dollars, for selling $x$ items, the graph of $y = f(x)$ in the $xy$-plane passes through the points $(8, 220)$ and $(10, 320)$. Substituting $(8, 220)$ and $(10, 320)$ for $(x_1, y_1)$ and $(x_2, y_2)$, respectively, in the slope formula yields $m = \frac{320 - 220}{10 - 8}$, which gives $m = \frac{100}{2}$, or $m = 50$. Substituting $50$ for $m$, $8$ for $x$, and $220$ for $f(x)$ in $f(x) = mx + b$ yields $220 = (50)(8) + b$, or $220 = 400 + b$. Subtracting $400$ from each side of this equation yields $-180 = b$. Substituting $50$ for $m$ and $-180$ for $b$ in $f(x) = mx + b$ yields $f(x) = 50x - 180$. Therefore, the equation that defines $f$ is $f(x) = 50x - 180$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '8ad64841' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Any point $(x, y)$ that is a solution to the given system of inequalities must satisfy both inequalities in the system. The second inequality in the system can be rewritten as $x > y + 1$. Of the given answer choices, only choice D satisfies this inequality, because inequality $2 > -1 + 1$ is a true statement. The point $(2, -1)$ also satisfies the first inequality.

Alternate approach: Substituting $(2, -1)$ into the first inequality gives $-1 \le 3(2) + 1$, or $-1 \le 7$, which is a true statement. Substituting $(2, -1)$ into the second inequality gives $2 - (-1) > 1$, or $3 > 1$, which is a true statement. Therefore, since $(2, -1)$ satisfies both inequalities, it is a solution to the system.

Choice A is incorrect because substituting $-2$ for $x$ and $-1$ for $y$ in the first inequality gives $-1 \le 3(-2) + 1$, or $-1 \le -5$, which is false. Choice B is incorrect because substituting $-1$ for $x$ and $3$ for $y$ in the first inequality gives $3 \le 3(-1) + 1$, or $3 \le -2$, which is false. Choice C is incorrect because substituting $1$ for $x$ and $5$ for $y$ in the first inequality gives $5 \le 3(1) + 1$, or $5 \le 4$, which is false.$EXPL$ WHERE id = '948087f2' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The equation for the line representing the boundary of the shaded region can be written in slope-intercept form $y = b + mx$, where $m$ is the slope and $(0, b)$ is the $y$-intercept of the line. For the graph shown, the boundary line passes through the points $(0, 1)$ and $(1, -3)$. Given two points on a line, $(x_1, y_1)$ and $(x_2, y_2)$, the slope of the line can be calculated using the equation $m = \frac{y_2 - y_1}{x_2 - x_1}$. Substituting the points $(0, 1)$ and $(1, -3)$ for $(x_1, y_1)$ and $(x_2, y_2)$ in this equation yields $m = \frac{-3 - 1}{1 - 0}$, which is equivalent to $m = \frac{-4}{1}$, or $m = -4$. Since the point $(0, 1)$ represents the $y$-intercept, it follows that $b = 1$. Substituting $-4$ for $m$ and $1$ for $b$ in the equation $y = b + mx$ yields $y = 1 - 4x$ as the equation of the boundary line. Since the shaded region represents all the points above this boundary line, it follows that the shaded region shown represents the solutions to the inequality $y > 1 - 4x$.

Choice A is incorrect. This inequality represents a region below, not above, a boundary line with a slope of $4$, not $-4$.

Choice B is incorrect. This inequality represents a region below, not above, the boundary line shown.

Choice C is incorrect. This inequality represents a region whose boundary line has a slope of $4$, not $-4$.$EXPL$ WHERE id = 'd02193fb' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that the minimum value of $x$ is $12$ less than $6$ times another number $n$. Therefore, the possible values of $x$ are all greater than or equal to the value of $12$ less than $6$ times $n$. The value of $6$ times $n$ is given by the expression $6n$. The value of $12$ less than $6n$ is given by the expression $6n - 12$. Therefore, the possible values of $x$ are all greater than or equal to $6n - 12$. This can be shown by the inequality $x \ge 6n - 12$.

Choice A is incorrect. This inequality shows the possible values of $x$ if the maximum, not the minimum, value of $x$ is $12$ less than $6$ times $n$.

Choice C is incorrect. This inequality shows the possible values of $x$ if the maximum, not the minimum, value of $x$ is $6$ times $n$ less than $12$, not $12$ less than $6$ times $n$.

Choice D is incorrect. This inequality shows the possible values of $x$ if the minimum value of $x$ is $6$ times $n$ less than $12$, not $12$ less than $6$ times $n$.$EXPL$ WHERE id = '8f0c82e2' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The savings each year from installing the geothermal heating system will be the average annual energy cost for the home before the geothermal heating system installation minus the average annual energy cost after the geothermal heating system installation, which is $(4,334 - 2,712)$ dollars. In $t$ years, the savings will be $(4,334 - 2,712)t$ dollars. Therefore, the inequality that can be solved to find the number of years after installation at which the total amount of energy cost savings will exceed (be greater than) the installation cost, \$25,000, is $25,000 < (4,334 - 2,712)t$.

Choice A is incorrect. It gives the number of years after installation at which the total amount of energy cost savings will be less than the installation cost. Choice C is incorrect and may result from subtracting the average annual energy cost for the home from the onetime cost of the geothermal heating system installation. To find the predicted total savings, the predicted average cost should be subtracted from the average annual energy cost before the installation, and the result should be multiplied by the number of years, t. Choice D is incorrect and may result from misunderstanding the context. The ratio $\frac{4,332}{2,712}$ compares the average energy cost before installation and the average energy cost after installation; it does not represent the savings.$EXPL$ WHERE id = '90bd9ef8' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that the truck can tow a trailer if the combined weight of the trailer and the boxes it contains is no more than $4,600$ pounds. If the trailer has a weight of $500$ pounds and each box weighs $120$ pounds, the expression $500 + 120b$, where $b$ is the number of boxes, gives the combined weight of the trailer and the boxes. Since the combined weight must be no more than $4,600$ pounds, the possible numbers of boxes the truck can tow are given by the inequality $500 + 120b \le 4,600$. Subtracting $500$ from both sides of this inequality yields $120b \le 4,100$. Dividing both sides of this inequality by $120$ yields $b \le \frac{205}{6}$, or $b$ is less than or equal to approximately $34.17$. Since the number of boxes, $b$, must be a whole number, the maximum number of boxes the truck can tow is the greatest whole number less than $34.17$, which is $34$.

Choice B is incorrect. Towing the trailer and $35$ boxes would yield a combined weight of $4,700$ pounds, which is greater than $4,600$ pounds.

Choice C is incorrect. Towing the trailer and $38$ boxes would yield a combined weight of $5,060$ pounds, which is greater than $4,600$ pounds.

Choice D is incorrect. Towing the trailer and $39$ boxes would yield a combined weight of $5,180$ pounds, which is greater than $4,600$ pounds.$EXPL$ WHERE id = 'f02b4509' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that the model estimates that whales from the genus Eschrichtius travel $72$ to $77$ miles in the ocean each day during their migration. If one of these whales travels $72$ miles each day for $16$ days, then the whale travels $72(16)$ miles total. If one of these whales travels $77$ miles each day for $16$ days, then the whale travels $77(16)$ miles total. Therefore, the model estimates that in $16$ days of its migration, a whale from the genus Eschrichtius could travel at least $72(16)$ and at most $77(16)$ miles total. Thus, the inequality $(72)(16) \le x \le (77)(16)$ represents the estimated total number of miles, $x$, a whale from the genus Eschrichtius could travel in $16$ days of its migration.

Choice A is incorrect and may result from conceptual errors.

Choice C is incorrect and may result from conceptual errors.

Choice D is incorrect and may result from conceptual errors.$EXPL$ WHERE id = 'e9ef0e6b' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $16$. The total cost of the party is found by adding the onetime fee of the venue to the cost per attendee times the number of attendees. Let $x$ be the number of attendees. The expression $35 + 10.25x$ thus represents the total cost of the party. It's given that the budget is \$200, so this situation can be represented by the inequality $35 + 10.25x \le 200$. The greatest number of attendees can be found by solving this inequality for $x$. Subtracting $35$ from both sides of this inequality gives $10.25x \le 165$. Dividing both sides of this inequality by $10.25$ results in approximately $x \le 16.098$. Since the question is stated in terms of attendees, rounding $x$ down to the nearest whole number, $16$, gives the greatest number of attendees possible.$EXPL$ WHERE id = '74c98c82' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The perimeter of a rectangle is equal to the sum of $2$ times its length and $2$ times its width. It's given that the rectangle's length is $50$ inches and the width is $x$ inches. Therefore, the perimeter, in inches, is $2(50) + 2x$, or $100 + 2x$, which is equivalent to $2x + 100$. It's given that the perimeter is at most $210$ inches; therefore, $2x + 100 \le 210$ represents this situation.

Choice B is incorrect. This inequality represents a situation where the perimeter is at least, rather than at most, $210$ inches.

Choice C is incorrect. This inequality represents a situation where $2$ times the length, rather than the length, is $50$ inches.

Choice D is incorrect. This inequality represents a situation where $2$ times the length, rather than the length, is $50$ inches, and the perimeter is at least, rather than at most, $210$ inches.$EXPL$ WHERE id = '34aca984' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that a city employee will plant azaleas and boxwoods in a park, where $a$ is the number of azaleas that will be planted and $b$ is the number of boxwoods that will be planted. It's also given that there will be no more than $164$ total bushes planted, which can be represented by the inequality $a + b \le 164$. It's also given that the number of azaleas planted will be at most three times the number of boxwoods planted, which can be represented by the inequality $a \le 3b$. Therefore, the system of inequalities containing $a + b \le 164$ and $a \le 3b$ best represents this situation.

Choice A is incorrect. The inequality $a + b \ge 164$ represents a situation where at least $164$ total bushes will be planted, not that there will be no more than $164$ total bushes planted. Also, the inequality $3a \ge b$ represents a situation where the number of boxwoods that will be planted is at most three times the number of azaleas that will be planted, not that the number of azaleas planted will be at most three times the number of boxwoods planted.

Choice B is incorrect. The inequality $a + b \ge 164$ represents a situation where at least $164$ total bushes will be planted, not that there will be no more than $164$ total bushes planted.

Choice C is incorrect. The inequality $3a \ge b$ represents a situation where the number of boxwoods that will be planted is at most three times the number of azaleas that will be planted, not that the number of azaleas planted will be at most three times the number of boxwoods planted.$EXPL$ WHERE id = '6daf8d70' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that a particular botanist classifies a species of plant as tall if its typical height when fully grown is more than $100$ centimeters. The inequality $106 < h < 158$ represents possible heights $h$, in centimeters, for a plant species when fully grown where $h$ is between $106$ and $158$ centimeters. Since all values of $h$ in this inequality are greater than $100$ centimeters, this inequality represents the possible heights for a tall plant species.

Choice B is incorrect. This inequality represents possible heights $h$, in centimeters, for a plant species when fully grown where $h$ is between $80$ and $100$ centimeters, not more than $100$ centimeters.

Choice C is incorrect. This inequality represents possible heights $h$, in centimeters, for a plant species when fully grown where $h$ is between $42$ and $87$ centimeters, not more than $100$ centimeters.

Choice D is incorrect. This inequality represents possible heights $h$, in centimeters, for a plant species when fully grown where $h$ is between $17$ and $85$ centimeters, not more than $100$ centimeters.$EXPL$ WHERE id = '0ef4a7b6' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that the point $(x, 53)$ is a solution to the given system of inequalities in the $xy$-plane. This means that the coordinates of the point, when substituted for the variables $x$ and $y$, make both of the inequalities in the system true. Substituting $53$ for $y$ in the inequality $y > 14$ yields $53 > 14$, which is true. Substituting $53$ for $y$ in the inequality $4x + y < 18$ yields $4x + 53 < 18$. Subtracting $53$ from both sides of this inequality yields $4x < -35$. Dividing both sides of this inequality by $4$ yields $x < -8.75$. Therefore, $x$ must be a value less than $-8.75$. Of the given choices, only $-9$ is less than $-8.75$.

Choice B is incorrect. Substituting $-5$ for $x$ and $53$ for $y$ in the inequality $4x + y < 18$ yields $4(-5) + 53 < 18$, or $33 < 18$, which is not true.

Choice C is incorrect. Substituting $5$ for $x$ and $53$ for $y$ in the inequality $4x + y < 18$ yields $4(5) + 53 < 18$, or $73 < 18$, which is not true.

Choice D is incorrect. Substituting $9$ for $x$ and $53$ for $y$ in the inequality $4x + y < 18$ yields $4(9) + 53 < 18$, or $89 < 18$, which is not true.$EXPL$ WHERE id = 'f2bbd43d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. In each choice, the values of $x$ are $2$, $4$, and $6$. Substituting the first value of $x$, $2$, for $x$ in the given inequality yields $y > 4(2) + 8$, or $y > 16$. Therefore, when $x = 2$, the corresponding value of $y$ must be greater than $16$. Of the given choices, only choice A is a table where the value of $y$ corresponding to $x = 2$ is greater than $16$. To confirm that the other values of $x$ in this table and their corresponding values of $y$ are also solutions to the given inequality, the values of $x$ and $y$ in the table can be substituted for $x$ and $y$ in the given inequality. Substituting $4$ for $x$ and $30$ for $y$ in the given inequality yields $30 > 4(4) + 8$, or $30 > 24$, which is true. Substituting $6$ for $x$ and $41$ for $y$ in the given inequality yields $41 > 4(6) + 8$, or $41 > 32$, which is true. It follows that for choice A, all the values of $x$ and their corresponding values of $y$ are solutions to the given inequality.

Choice B is incorrect. Substituting $2$ for $x$ and $8$ for $y$ in the given inequality yields $8 > 4(2) + 8$, or $8 > 16$, which is false.

Choice C is incorrect. Substituting $2$ for $x$ and $13$ for $y$ in the given inequality yields $13 > 4(2) + 8$, or $13 > 16$, which is false.

Choice D is incorrect. Substituting $2$ for $x$ and $13$ for $y$ in the given inequality yields $13 > 4(2) + 8$, or $13 > 16$, which is false.$EXPL$ WHERE id = 'd9733ed9' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The equation for the line representing the boundary of the shaded region can be written in slope-intercept form $y = b + mx$, where $m$ is the slope and $(0, b)$ is the $y$-intercept of the line. For the graph shown, the boundary line passes through the points $(0, -1)$ and $(1, -4)$. Given two points on a line, $(x_1, y_1)$ and $(x_2, y_2)$, the slope of the line can be calculated using the equation $m = \frac{y_2 - y_1}{x_2 - x_1}$. Substituting the points $(0, -1)$ and $(1, -4)$ for $(x_1, y_1)$ and $(x_2, y_2)$ in this equation yields $m = \frac{-4 - (-1)}{1 - 0}$, which is equivalent to $m = \frac{-3}{1}$, or $m = -3$. Since the point $(0, -1)$ represents the $y$-intercept, it follows that $b = -1$. Substituting $-3$ for $m$ and $-1$ for $b$ in the equation $y = b + mx$ yields $y = -1 - 3x$ as the equation of the boundary line. Since the shaded region represents all the points above this boundary line, it follows that the shaded region shown represents the solutions to the inequality $y > -1 - 3x$.

Choice A is incorrect. This inequality represents a region below, not above, a boundary line with a slope of $3$, not $-3$.

Choice B is incorrect. This inequality represents a region below, not above, the boundary line shown.

Choice C is incorrect. This inequality represents a region whose boundary line has a slope of $3$, not $-3$.$EXPL$ WHERE id = 'c41e5688' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. A solution $(x, y)$ to the given inequality is a value of $x$ and the corresponding value of $y$ such that the value of $y$ is greater than the value of $7x - 4$. All the tables in the choices have the same three values of $x$, so each of the three values of $x$ can be substituted in the given inequality to compare the corresponding values of $y$ in each of the tables. Substituting $3$ for $x$ in the given inequality yields $y > 7(3) - 4$, or $y > 17$. Substituting $5$ for $x$ in the given inequality yields $y > 7(5) - 4$, or $y > 31$. Substituting $8$ for $x$ in the given inequality yields $y > 7(8) - 4$, or $y > 52$. Therefore, when $x = 3$, $x = 5$, and $x = 8$, the corresponding values of $y$ must be greater than $17$, greater than $31$, and greater than $52$, respectively. In the table in choice D, when $x = 3$, the corresponding value of $y$ is $21$, which is greater than $17$; when $x = 5$, the corresponding value of $y$ is $35$, which is greater than $31$; when $x = 8$, the corresponding value of $y$ is $56$, which is greater than $52$. Of the given choices, only choice D gives values of $x$ and their corresponding values of $y$ that are all solutions to the given inequality.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '6cb9bf45' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The inequality $y < x$ indicates that for any solution to the given system of inequalities, the value of $x$ must be greater than the corresponding value of $y$. The inequality $x < 22$ indicates that for any solution to the given system of inequalities, the value of $x$ must be less than $22$. Of the given choices, only choice A contains values of $x$ that are each greater than the corresponding value of $y$ and less than $22$. Therefore, for choice A, all the values of $x$ and their corresponding values of $y$ are solutions to the given system of inequalities.

Choice B is incorrect. The values in this table aren't solutions to the inequality $y < x$.

Choice C is incorrect. The values in this table aren't solutions to the inequality $x < 22$.

Choice D is incorrect. The values in this table aren't solutions to the inequality $y < x$ or the inequality $x < 22$.$EXPL$ WHERE id = 'ecca0603' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $-2$. It's given that a number $x$ is at most $17$ less than $5$ times the value of $y$, or $x \le 5y - 17$. Substituting $3$ for $y$ in this inequality yields $x \le 5(3) - 17$, or $x \le -2$. Thus, if the value of $y$ is $3$, the greatest possible value of $x$ is $-2$.$EXPL$ WHERE id = 'c17d9ba9' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. When Alice trains, it's recommended that p be between 0.5 and 0.85. Therefore, her target training heart rate is represented by the values of H corresponding to $0.5 \le p \le 0.85$. When $p = 0.5$, $H = 120(0.5) + 60$, or $H = 120$. When $p = 0.85$, $H = 120(0.85) + 60$, or $H = 162$. Therefore, the inequality that describes Alice's target training heart rate is $120 \le H \le 162$.

Choice B is incorrect. This inequality describes Alice's target heart rate for $0.35 \le p \le 0.5$. Choice C is incorrect. This inequality describes her target heart rate for $0 \le p \le 0.85$. Choice D is incorrect. This inequality describes her target heart rate for $0 \le p \le 0.35$.$EXPL$ WHERE id = 'b31c3117' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $25$. The total cost of the party is found by adding the onetime fee of the venue to the cost per attendee times the number of attendees. Let $x$ be the number of attendees. The expression $35 + 10.25x$ thus represents the total cost of the party. It's given that the budget is \$300, so this situation can be represented by the inequality $35 + 10.25x \le 300$. Subtracting $35$ from both sides of this inequality gives $10.25x \le 265$. Dividing both sides of this inequality by $10.25$ results in approximately $x \le 25.854$. Since the question is stated in terms of attendees, rounding $25.854$ down to the greatest whole number gives the greatest number of attendees possible, which is $25$.$EXPL$ WHERE id = 'b78cd5df' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that the elephant weighs 200 pounds at birth and gains more than 2 pounds but less than 3 pounds per day during its first year. The inequality $200 + 2d < w < 200 + 3d$ represents this situation, where $d$ is the number of days after birth. Substituting $365$ for $d$ in the inequality gives $200 + 2(365) < w < 200 + 3(365)$, or $930 < w < 1,295$.

Choice A is incorrect and may result from solving the inequality $200(2) < w < 200(3)$. Choice B is incorrect and may result from solving the inequality for a weight range of more than 1 pound but less than 2 pounds: $200 + 1(365) < w < 200 + 2(365)$. Choice C is incorrect and may result from calculating the possible weight gained by the elephant during the first year without adding the 200 pounds the elephant weighed at birth.$EXPL$ WHERE id = '80da233d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. For a point $(x,y)$ to be a solution to the given inequality in the $xy$-plane, the value of the point's $y$-coordinate must be less than the value of $-4x+4$, where $x$ is the value of the $x$-coordinate of the point. This is true of the point $(-4,0)$ because $0<-4(-4)+4$, or $0<20$. Therefore, the point $(-4,0)$ is a solution to the given inequality.

Choices A, B, and C are incorrect. None of these points are a solution to the given inequality because each point's $y$-coordinate is greater than the value of $-4x+4$ for the point's $x$-coordinate.$EXPL$ WHERE id = 'bf5f80c6' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that a truck can haul a maximum of $5,630$ pounds. It's also given that during one trip, the truck will be used to haul a $190$-pound piece of equipment as well as several crates. It follows that the truck can haul at most $5,630-190$, or $5,440$, pounds of crates. Since $x$ represents the number of $25$-pound crates, the expression $25x$ represents the weight of the $25$-pound crates. Since $y$ represents the number of $62$-pound crates, $62y$ represents the weight of the $62$-pound crates. Therefore, $25x+62y$ represents the total weight of the crates the truck can haul. Since the truck can haul at most $5,440$ pounds of crates, the total weight of the crates must be less than or equal to $5,440$ pounds, or $25x+62y\leq 5,440$.

Choice B is incorrect. This represents the possible combinations of the number of $25$-pound crates, $x$, and the number of $62$-pound crates, $y$, the truck can haul during one trip if it can haul a minimum, not a maximum, of $5,630$ pounds.

Choice C is incorrect. This represents the possible combinations of the number of $62$-pound crates, $x$, and the number of $25$-pound crates, $y$, the truck can haul during one trip if only crates are being hauled.

Choice D is incorrect. This represents the possible combinations of the number of $62$-pound crates, $x$, and the number of $25$-pound crates, $y$, the truck can haul during one trip if it can haul a minimum, not a maximum, weight of $5,630$ pounds and only crates are being hauled.$EXPL$ WHERE id = 'dd875c97' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The solutions to the given system of inequalities is the set of all ordered pairs $(x,y)$ that satisfy both inequalities in the system. For an ordered pair to satisfy the inequality $y\leq x$, the value of the ordered pair's $y$-coordinate must be less than or equal to the value of the ordered pair's $x$-coordinate. This is true of the ordered pair $(0,-1)$, because $-1\leq 0$. To satisfy the inequality $y\leq -x$, the value of the ordered pair's $y$-coordinate must be less than or equal to the value of the additive inverse of the ordered pair's $x$-coordinate. This is also true of the ordered pair $(0,-1)$. Because $0$ is its own additive inverse, $-1\leq -(0)$ is the same as $-1\leq 0$. Therefore, the ordered pair $(0,-1)$ is a solution to the given system of inequalities.

Choice A is incorrect. This ordered pair satisfies only the inequality $y\leq x$ in the given system, not both inequalities. Choice B incorrect. This ordered pair satisfies only the inequality $y\leq -x$ in the system, but not both inequalities. Choice C is incorrect. This ordered pair satisfies neither inequality.$EXPL$ WHERE id = '968e9e51' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Since the shaded region shown represents the solutions to an inequality, an ordered pair $(x,y)$ is a solution to the inequality if it's represented by a point in the shaded region. Of the given choices, only $(6,-2)$ is represented by a point in the shaded region. Therefore, the ordered pair $(6,-2)$ is a solution to this inequality.

Choice A is incorrect and may result from conceptual errors.

Choice B is incorrect and may result from conceptual errors.

Choice C is incorrect and may result from conceptual errors.$EXPL$ WHERE id = '0b221d05' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Placing the parking spaces with the minimum width of $7.5$ feet gives the maximum possible number of parking spaces. Thus, the maximum number that can be placed perpendicular to a $135$-foot-long curb is $\frac{135}{7.5}=18$. Placing the parking spaces with the maximum width of $9$ feet gives the minimum number of parking spaces. Thus, the minimum number that can be placed perpendicular to a $135$-foot-long curb is $\frac{135}{9}=15$. Therefore, if $n$ is the number of parking spaces in the lot, the range of possible values for $n$ is $15\leq n\leq 18$.

Choices A and C are incorrect. These choices equate the length of the curb with the maximum possible number of parking spaces. Choice B is incorrect. This is the range of possible values for the width of a parking space instead of the range of possible values for the number of parking spaces.$EXPL$ WHERE id = '64c85440' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that for a snowstorm in a certain town, the minimum rate of snowfall recorded was $0.6$ inches per hour, the maximum rate of snowfall recorded was $1.8$ inches per hour, and $s$ represents a rate of snowfall, in inches per hour, recorded for this snowstorm. It follows that the inequality $0.6\leq s\leq 1.8$ is true for all values of $s$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '9e5863bd' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. All the tables in the choices have the same three values of $x$, $440$, $441$, and $442$, so each of the three values of $x$ can be substituted in the given inequality to compare the corresponding values of $y$ in each of the tables. Substituting $440$ for $x$ in the given inequality yields $2(440)-y>883$, or $880-y>883$. Subtracting $880$ from both sides of this inequality yields $-y>3$. Dividing both sides of this inequality by $-1$ yields $y<-3$. Therefore, when $x=440$, the corresponding value of $y$ must be less than $-3$. Substituting $441$ for $x$ in the given inequality yields $2(441)-y>883$, or $882-y>883$. Subtracting $882$ from both sides of this inequality yields $-y>1$. Dividing both sides of this inequality by $-1$ yields $y<-1$. Therefore, when $x=441$, the corresponding value of $y$ must be less than $-1$. Substituting $442$ for $x$ in the given inequality yields $2(442)-y>883$, or $884-y>883$. Subtracting $884$ from both sides of this inequality yields $-y>-1$. Dividing both sides of this inequality by $-1$ yields $y<1$. Therefore, when $x=442$, the corresponding value of $y$ must be less than $1$. For the table in choice D, when $x=440$, the corresponding value of $y$ is $-4$, which is less than $-3$; when $x=441$, the corresponding value of $y$ is $-2$, which is less than $-1$; when $x=442$, the corresponding value of $y$ is $0$, which is less than $1$. Therefore, the table in choice D gives values of $x$ and their corresponding values of $y$ that are all solutions to the given inequality.

Choice A is incorrect. When $x=440$, the corresponding value of $y$ in this table is $0$, which isn't less than $-3$.

Choice B is incorrect. When $x=440$, the corresponding value of $y$ in this table is $0$, which isn't less than $-3$.

Choice C is incorrect. When $x=440$, the corresponding value of $y$ in this table is $-2$, which isn't less than $-3$.$EXPL$ WHERE id = 'e723bd67' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Let $a$ equal the number of $120$-pound packages, and let $b$ equal the number of $100$-pound packages. It's given that the total weight of the packages can be at most 1,100 pounds: the inequality $120a+100b\leq 1,100$ represents this situation. It's also given that the helicopter must carry at least 10 packages: the inequality $a+b\geq 10$ represents this situation. Values of $a$ and $b$ that satisfy these two inequalities represent the allowable numbers of $120$-pound packages and $100$-pound packages the helicopter can transport. To maximize the number of $120$-pound packages, $a$, in the helicopter, the number of $100$-pound packages, $b$, in the helicopter needs to be minimized. Expressing $b$ in terms of $a$ in the second inequality yields $b\geq 10-a$, so the minimum value of $b$ is equal to $10-a$. Substituting $10-a$ for $b$ in the first inequality results in $120a+100(10-a)\leq 1,100$. Using the distributive property to rewrite this inequality yields $120a+1,000-100a\leq 1,100$, or $20a+1,000\leq 1,100$. Subtracting $1,000$ from both sides of this inequality yields $20a\leq 100$. Dividing both sides of this inequality by $20$ results in $a\leq 5$. This means that the maximum number of $120$-pound packages that the helicopter can carry per trip is $5$.

Choices A, B, and D are incorrect and may result from incorrectly creating or solving the system of inequalities.$EXPL$ WHERE id = 'f224df07' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The sum of the interior angles of a triangle is $180^\circ$. It's given that the interior angles of triangle $ABC$ are $54^\circ$, $90^\circ$, and $(\frac{k}{2})^\circ$. It follows that $54 + 90 + \frac{k}{2} = 180$, or $144 + \frac{k}{2} = 180$. Subtracting $144$ from each side of this equation yields $\frac{k}{2} = 36$. Multiplying each side of this equation by $2$ yields $k = 72$. Therefore, the value of $k$ is $72$.

Choice A is incorrect. This is the value of $\frac{k}{2}$, not $k$.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '95ca2683' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that triangle $LMN$ is similar to triangle $PQR$. Corresponding angles of similar triangles are congruent. Since angle $M$ and angle $Q$ correspond to each other, they must be congruent. Therefore, if the measure of angle $M$ is $53^\circ$, then the measure of angle $Q$ is also $53^\circ$.

Choice A is incorrect and may result from concluding that angle $M$ and angle $Q$ are complementary rather than congruent.

Choice C is incorrect and may result from concluding that angle $M$ and angle $Q$ are supplementary rather than congruent.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '4ff7b652' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that angle ACE measures $62^\circ$. Since segments AE and BD are parallel, angles BDC and CEA are congruent. Therefore, angle CEA measures $58^\circ$. The sum of the measures of angles ACE, CEA, and CAE is $180^\circ$ since the sum of the interior angles of triangle ACE is equal to $180^\circ$. Let the measure of angle CAE be $x^\circ$. Therefore, $62 + 58 + x = 180$, which simplifies to $x = 60$. Thus, the measure of angle CAE is $60^\circ$.

Choice A is incorrect. This is the measure of angle AEC, not that of angle CAE. Choice C is incorrect. This is the measure of angle ACE, not that of CAE. Choice D is incorrect. This is the sum of the measures of angles ACE and CEA.$EXPL$ WHERE id = '6dd463ca' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $21$. It's given that triangles $ABC$ and $DEF$ are congruent with angle $A$ corresponding to angle $D$. Corresponding angles of congruent triangles are congruent and, therefore, have equal measure. It's given that the measure of angle $A$ is $69^\circ$. It follows that the measure of angle $D$ is also $69^\circ$. It's given that angle $E$ is a right angle. Therefore, the measure of angle $E$ is $90^\circ$. Let $x$ represent the measure, in degrees, of angle $F$. Since the measures of the angles in a triangle sum to $180^\circ$, it follows that $69 + 90 + x = 180$, or $159 + x = 180$. Subtracting $159$ from both sides of this equation yields $x = 21$. Therefore, the measure, in degrees, of angle $F$ is $21$.$EXPL$ WHERE id = '7a8ad237' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $20$. By the equality given, the three pairs of corresponding sides of the two triangles are in the same proportion. By the side-side-side (SSS) similarity theorem, triangle $ABC$ is similar to triangle $DEF$. In similar triangles, the measures of corresponding angles are congruent. Since angle $BAC$ corresponds to angle $EDF$, these two angles are congruent and their measures are equal. It's given that the measure of angle $BAC$ is $20^\circ$, so the measure of angle $EDF$ is also $20^\circ$.$EXPL$ WHERE id = '1c3d613c' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. In the figure shown, since $\overline{QS}$ is a line segment, the sum of the measures of $\angle PRS$ and $\angle PRQ$ is $180^\circ$. It's given that the measure of $\angle PRS$ is $163^\circ$. Thus, the measure of $\angle PRQ$ is $(180 - 163)^\circ$, or $17^\circ$. The sum of the measures of the interior angles of a triangle is $180^\circ$. It's given that the measure of $\angle PQR$ is $132^\circ$. Therefore, the measure of $\angle QPR$ is $(180 - 17 - 132)^\circ$, or $31^\circ$.

Choice A is incorrect. This is the measure of the supplement of $\angle PQR$, not the measure of $\angle QPR$.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect. This is the measure of $\angle PRQ$, not the measure of $\angle QPR$.$EXPL$ WHERE id = '014edcb7' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Vertical angles, which are angles that are opposite each other when two lines intersect, are congruent. The figure shows that lines $t$ and $m$ intersect. It follows that the angle with measure $x^\circ$ and the angle with measure $y^\circ$ are vertical angles, so $x = y$. It's given that $x = 6k + 13$ and $y = 8k - 29$. Substituting $6k + 13$ for $x$ and $8k - 29$ for $y$ in the equation $x = y$ yields $6k + 13 = 8k - 29$. Subtracting $6k$ from both sides of this equation yields $13 = 2k - 29$. Adding $29$ to both sides of this equation yields $42 = 2k$, or $2k = 42$. Dividing both sides of this equation by $2$ yields $k = 21$. It's given that lines $m$ and $n$ are parallel, and the figure shows that lines $m$ and $n$ are intersected by a transversal, line $t$. If two parallel lines are intersected by a transversal, then the same-side interior angles are supplementary. It follows that the same-side interior angles with measures $y^\circ$ and $z^\circ$ are supplementary, so $y + z = 180$. Substituting $8k - 29$ for $y$ in this equation yields $8k - 29 + z = 180$. Substituting $21$ for $k$ in this equation yields $8(21) - 29 + z = 180$, or $139 + z = 180$. Subtracting $139$ from both sides of this equation yields $z = 41$. Therefore, the value of $z$ is $41$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect. This is the value of $k$, not $z$.

Choice D is incorrect. This is the value of $x$ or $y$, not $z$.$EXPL$ WHERE id = '2adbf1b1' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The sum of the three interior angles in a triangle is $180^\circ$. It's given that angle A measures $50^\circ$. If angle B measured $100^\circ$, the measure of angle C would be $180^\circ - (50^\circ + 100^\circ) = 30^\circ$. Thus, the measures of the angles in the triangle would be $50^\circ$, $100^\circ$, and $30^\circ$. However, an isosceles triangle has two angles of equal measure. Therefore, angle B can't measure $100^\circ$.

Choice A is incorrect. If angle B has measure $50^\circ$, then angle C would measure $180^\circ - (50^\circ + 50^\circ) = 80^\circ$, and $50^\circ$, $50^\circ$, and $80^\circ$ could be the angle measures of an isosceles triangle. Choice B is incorrect. If angle B has measure $65^\circ$, then angle C would measure $180^\circ - (65^\circ + 50^\circ) = 65^\circ$, and $50^\circ$, $65^\circ$, and $65^\circ$ could be the angle measures of an isosceles triangle. Choice C is incorrect. If angle B has measure $80^\circ$, then angle C would measure $180^\circ - (80^\circ + 50^\circ) = 50^\circ$, and $50^\circ$, $80^\circ$, and $50^\circ$ could be the angle measures of an isosceles triangle.$EXPL$ WHERE id = '901e3285' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that quadrilateral $P'Q'R'S'$ is similar to quadrilateral $PQRS$, where $P$, $Q$, $R$, and $S$ correspond to $P'$, $Q'$, $R'$, and $S'$, respectively. Since corresponding angles of similar quadrilaterals are congruent, it follows that the measure of angle $P$ is equal to the measure of angle $P'$. It's given that the measure of angle $P$ is $30^\circ$. Therefore, the measure of angle $P'$ is $30^\circ$.

Choice A is incorrect. This is $\frac{1}{3}$ the measure of angle $P'$.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect. This is $3$ times the measure of angle $P'$.$EXPL$ WHERE id = 'c7bed21d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. When two angles of one triangle are congruent to two angles of another triangle, the triangles are similar. It's given that in triangle $DEF$, the measure of angle $D$ is $47^\circ$ and the measure of angle $E$ is $97^\circ$. It's also given that in triangle $RST$, the measure of angle $R$ is $47^\circ$ and the measure of angle $S$ is $97^\circ$. It follows that angle $D$ is congruent to angle $R$ and that angle $E$ is congruent to angle $S$. Therefore, triangle $DEF$ is similar to triangle $RST$ and no additional information is needed.

Choice A is incorrect and may result from conceptual errors.

Choice B is incorrect and may result from conceptual errors.

Choice C is incorrect and may result from conceptual errors.$EXPL$ WHERE id = '2085e10e' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $84$. The sum of the measures of the interior angles of a triangle is $180^\circ$. It's given that in triangle $JKL$, the measures of $\angle K$ and $\angle L$ are each $48^\circ$. Adding the measures, in degrees, of $\angle K$ and $\angle L$ gives $48 + 48$, or $96$. Therefore, the measure of $\angle J$, in degrees, is $180 - 96$, or $84$.$EXPL$ WHERE id = 'fd8745fc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that triangle $ABC$ is similar to triangle $XYZ$, such that $A$, $B$, and $C$ correspond to $X$, $Y$, and $Z$, respectively. Therefore, side $AB$ corresponds to side $XY$. Since the length of each side of triangle $XYZ$ is $2$ times the length of its corresponding side in triangle $ABC$, it follows that the measure of side $XY$ is $2$ times the measure of side $AB$. Thus, since the measure of side $AB$ is $16$, then the measure of side $XY$ is $2(16)$, or $32$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect. This is the measure of side $AB$, not side $XY$.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'd3fe472f' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. In the figure shown, the angle measuring $y^\circ$ is congruent to its vertical angle formed by lines $s$ and $m$, so the measure of the vertical angle is also $y^\circ$. The vertical angle forms a same-side interior angle pair with the angle measuring $x^\circ$. It's given that lines $r$ and $s$ are parallel. Therefore, same-side interior angles in the figure are supplementary, which means the sum of the measure of the vertical angle and the measure of the angle measuring $x^\circ$ is $180^\circ$, or $x + y = 180$. Subtracting $x$ from both sides of this equation yields $y = 180 - x$. Substituting $180 - x$ for $y$ in the inequality $y < 65$ yields $180 - x < 65$. Adding $x$ to both sides of this inequality yields $180 < 65 + x$. Subtracting $65$ from both sides of this inequality yields $115 < x$, or $x > 115$. Thus, if $y < 65$, it must be true that $x > 115$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect. $x + y$ must be equal to, not less than, $180$.

Choice D is incorrect. $x + y$ must be equal to, not greater than, $180$.$EXPL$ WHERE id = 'a4c05a1b' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that triangle $CAE$ is similar to triangle $CBD$. Corresponding angles in similar triangles have equal measure. Angle $BCD$ and angle $ACE$ represent the same angle. It follows that angle $BCD$ and angle $ACE$ have equal measure and are corresponding angles. It's given in the figure that angle $BDC$ and angle $AEC$ are right angles and therefore have equal measure. It follows that angle $BDC$ and angle $AEC$ are corresponding angles. Therefore, angle $CBD$ and angle $CAE$ are corresponding angles and have equal measure. It's given that the measure of angle $CBD$ is $57^\circ$, so the measure of angle $CAE$ is $57^\circ$.

Choice A is incorrect and may result from conceptual errors.

Choice B is incorrect and may result from conceptual errors.

Choice D is incorrect and may result from conceptual errors.$EXPL$ WHERE id = '2f7c92ad' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. In right triangle $ABC$, the measure of angle $B$ must be $58^\circ$ because the sum of the measure of angle $A$, which is $32^\circ$, and the measure of angle $B$ is $90^\circ$. Angle $D$ in the right triangle $DEF$ has measure $58^\circ$. Hence, triangles $ABC$ and $DEF$ are similar (by angle-angle similarity). Since $\overline{BC}$ is the side opposite to the angle with measure $32^\circ$ and $AB$ is the hypotenuse in right triangle $ABC$, the ratio $\frac{BC}{AB}$ is equal to $\frac{DF}{DE}$.

Alternate approach: The trigonometric ratios can be used to answer this question. In right triangle $ABC$, the ratio $\frac{BC}{AB} = \sin(32^\circ)$. The angle $E$ in triangle $DEF$ has measure $32^\circ$ because $m\angle D + m\angle E = 90^\circ$. In triangle $DEF$, the ratio $\frac{DF}{DE} = \sin(32^\circ)$. Therefore, $\frac{DF}{DE} = \frac{BC}{AB}$.

Choice A is incorrect because $\frac{DE}{DF}$ is the reciprocal of the ratio $\frac{BC}{AB}$. Choice C is incorrect because $\frac{DF}{EF} = \frac{BC}{AC}$, not $\frac{BC}{AB}$. Choice D is incorrect because $\frac{EF}{DE} = \frac{AC}{AB}$, not $\frac{BC}{AB}$.$EXPL$ WHERE id = '933fee1a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that each side of equilateral triangle S is multiplied by a scale factor of $k$ to create equilateral triangle T. Since the length of each side of triangle T is greater than the length of each side of triangle S, the scale factor of $k$ must be greater than $1$. Of the given choices, only $\frac{29}{28}$ is greater than $1$.

Choice B is incorrect. If each side of equilateral triangle S is multiplied by a scale factor of $1$, the length of each side of triangle T would be equal to the length of each side of triangle S.

Choice C is incorrect. If each side of equilateral triangle S is multiplied by a scale factor of $\frac{28}{29}$, the length of each side of triangle T would be less than the length of each side of triangle S.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'd7a8aa9c' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that triangle $ABC$ is similar to triangle $XYZ$, where $A$, $B$, and $C$ correspond to $X$, $Y$, and $Z$, respectively. It follows that side $AB$ corresponds to side $XY$ and side $BC$ corresponds to side $YZ$. Since the lengths of corresponding sides in similar triangles are proportional, it follows that $\frac{XY}{AB} = \frac{YZ}{BC}$. Substituting $170$ for $AB$, $60$ for $YZ$, and $850$ for $BC$ in this equation yields $\frac{XY}{170} = \frac{60}{850}$. Multiplying each side of this equation by $170$ yields $XY = 12$. Therefore, the length of $\overline{XY}$ is $12$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect. This is the length of $\overline{YZ}$, not $\overline{XY}$.$EXPL$ WHERE id = '055aafe7' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The figure shows that angle $P$ in $\triangle QPR$ and angle $T$ in $\triangle STR$ are right angles. It follows that angle $P$ is congruent to angle $T$. The figure also shows that the measures of angle $QRP$ and angle $SRT$ are both $x^\circ$. Therefore, angle $QRP$ is congruent to angle $SRT$. It's given that $\triangle QPR$ is similar to $\triangle STR$. Since angle $P$ is congruent to angle $T$, and angle $QRP$ is congruent to angle $SRT$, it follows that $\overline{QR}$ corresponds to $\overline{SR}$, and $\overline{QP}$ corresponds to $\overline{ST}$. Since corresponding sides of similar triangles are proportional, it follows that $\frac{SR}{QR} = \frac{ST}{QP}$. It's also given that the lengths of $\overline{ST}$, $\overline{QP}$, and $\overline{QR}$ are $14$, $15$, and $25$, respectively. Substituting $14$ for $ST$, $15$ for $QP$, and $25$ for $QR$ in the equation $\frac{SR}{QR} = \frac{ST}{QP}$ yields $\frac{SR}{25} = \frac{14}{15}$. Multiplying each side of this equation by $25$ yields $SR = \left(\frac{14}{15}\right)(25)$, or $SR = \frac{350}{15}$. Thus, the length of $\overline{SR}$ is $\frac{350}{15}$.

Choice B is incorrect. This is the result of solving the equation $\frac{SR}{25} = \frac{14}{20}$, not $\frac{SR}{25} = \frac{14}{15}$.

Choice C is incorrect. This is the result of solving the equation $\frac{SR}{14} = \frac{15}{20}$, not $\frac{SR}{25} = \frac{14}{15}$.

Choice D is incorrect. This is the result of solving the equation $\frac{SR}{14} = \frac{15}{25}$, not $\frac{SR}{25} = \frac{14}{15}$.$EXPL$ WHERE id = '51f26ce8' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Each tree and its shadow can be modeled using a right triangle, where the height of the tree and the length of its shadow are the legs of the triangle. At a given point in time, the right triangles formed by two nearby trees and their respective shadows will be similar. Therefore, if the height of the other tree is $x$, in feet, the value of $x$ can be calculated by solving the proportional relationship $\frac{10 \text{ feet tall}}{5 \text{ feet long}} = \frac{x \text{ feet tall}}{2 \text{ feet long}}$. This equation is equivalent to $\frac{10}{5} = \frac{x}{2}$, or $2 = \frac{x}{2}$. Multiplying each side of the equation $2 = \frac{x}{2}$ by $2$ yields $4 = x$. Therefore, the other tree is $4$ feet tall.

Choice A is incorrect and may result from calculating the difference between the lengths of the shadows, rather than the height of the other tree.

Choice C is incorrect and may result from calculating the difference between the height of the $10$-foot-tall tree and the length of the shadow of the other tree, rather than calculating the height of the other tree.

Choice D is incorrect and may result from a conceptual or calculation error.$EXPL$ WHERE id = '94364a79' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Since $\overline{AF}$, $\overline{BE}$, and $\overline{CD}$ are parallel, quadrilaterals $AFEB$ and $BEDC$ are similar. Let $x$ represent the length of $\overline{ED}$. With similar figures, the ratios of the lengths of corresponding sides are equal. It follows that $\frac{9}{18.5} = \frac{8.5}{x}$. Multiplying both sides of this equation by $18.5$ and by $x$ yields $9x = (18.5)(8.5)$, or $9x = 157.25$. Dividing both sides of this equation by $9$ yields $x = 17.47$, which to the nearest tenth is $17.5$.

Choices A, C, and D are incorrect and may result from errors made when setting up the proportion.$EXPL$ WHERE id = '81b664bc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $57$. Based on the figure, the angle with measure $y^\circ$ and the angle vertical to the angle with measure $58^\circ$ are same side interior angles. Since vertical angles are congruent, the angle vertical to the angle with measure $58^\circ$ also has measure $58^\circ$. It's given that lines $q$ and $r$ are parallel. Therefore, same side interior angles between lines $q$ and $r$ are supplementary. It follows that $y + 58 = 180$. If $y = 2x + 8$, then the value of $x$ can be found by substituting $2x + 8$ for $y$ in the equation $y + 58 = 180$, which yields $(2x + 8) + 58 = 180$, or $2x + 66 = 180$. Subtracting $66$ from both sides of this equation yields $2x = 114$. Dividing both sides of this equation by $2$ yields $x = 57$. Thus, if $y = 2x + 8$, the value of $x$ is $57$.$EXPL$ WHERE id = '686b5212' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that $x$ is positive. Therefore, multiplying each side of the given equation by $-150x$ yields $-150xv = w$, which is equivalent to $w = -150vx$. Thus, the equation $w = -150vx$ correctly expresses $w$ in terms of $v$ and $x$.

Choice B is incorrect. This equation is equivalent to $v = -\frac{wx}{150}$.

Choice C is incorrect. This equation is equivalent to $v = -\frac{x}{150w}$.

Choice D is incorrect. This equation is equivalent to $v = w - 150x$.$EXPL$ WHERE id = '4e18fc5d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The solutions to a system of two equations correspond to points where the graphs of the equations intersect. The given graphs intersect at 2 points; therefore, the system has 2 solutions.

Choice A is incorrect because the graphs intersect. Choice B is incorrect because the graphs intersect more than once. Choice D is incorrect. It's not possible for the graph of a quadratic equation and the graph of a linear equation to intersect more than twice.$EXPL$ WHERE id = 'a5663025' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It is given that $y = x + 1$ and $y = x^2 + x$. Setting the values for $y$ equal to each other yields $x + 1 = x^2 + x$. Subtracting $x$ from each side of this equation yields $x^2 = 1$. Therefore, $x$ can equal $1$ or $-1$. Of these, only $-1$ is given as a choice.

Choice B is incorrect. If $x = 0$, then $x + 1 = 1$, but $x^2 + x = 0^2 + 0 = 0 \neq 1$. Choice C is incorrect. If $x = 2$, then $x + 1 = 3$, but $x^2 + x = 2^2 + 2 = 6 \neq 3$. Choice D is incorrect. If $x = 3$, then $x + 1 = 4$, but $x^2 + x = 3^2 + 3 = 12 \neq 4$.$EXPL$ WHERE id = 'd0a7871e' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Using the quadratic formula to solve the given expression yields $x = \frac{-(-1) \pm \sqrt{(-1)^2 - (4)(1)(-1)}}{(2)(1)} = \frac{1 \pm \sqrt{5}}{2}$. Therefore, $x = \frac{1+\sqrt{5}}{2}$ and $x = \frac{1-\sqrt{5}}{2}$ satisfy the given equation.

Choices A and B are incorrect and may result from incorrectly factoring or incorrectly applying the quadratic formula. Choice D is incorrect and may result from a sign error.$EXPL$ WHERE id = '7f81d0c3' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The number of solutions of a quadratic equation of the form $ax^2 + bx + c = 0$, where $a$, $b$, and $c$ are constants, can be determined by the value of the discriminant, $b^2 - 4ac$. If the value of the discriminant is positive, then the quadratic equation has exactly two distinct real solutions. If the value of the discriminant is equal to zero, then the quadratic equation has exactly one real solution. If the value of the discriminant is negative, then the quadratic equation has zero real solutions. In the given equation, $x^2 - 12x + 27 = 0$, $a = 1$, $b = -12$, and $c = 27$. Substituting these values for $a$, $b$, and $c$ in $b^2 - 4ac$ yields $(-12)^2 - 4(1)(27)$, or $36$. Since the value of its discriminant is positive, the given equation has exactly two distinct real solutions.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'b4acba95' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that the equation $7m = 5(n + p)$ relates the positive numbers $m$, $n$, and $p$. Dividing both sides of the given equation by $5$ yields $\frac{7m}{5} = n + p$. Subtracting $p$ from both sides of this equation yields $\frac{7m}{5} - p = n$, or $n = \frac{7m}{5} - p$. It follows that the equation $n = \frac{7m}{5} - p$ correctly gives $n$ in terms of $m$ and $p$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'ff2c1431' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Since the square of a real number is never negative, the given equation isn't true for any real value of $x$. Therefore, the given equation has zero distinct real solutions.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '6bdcac03' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is either $-30$ or $30$. Adding $7$ to each side of the given equation yields $(d - 30)(d + 30) = 0$. Since a product of two factors is equal to $0$ if and only if at least one of the factors is $0$, either $d - 30 = 0$ or $d + 30 = 0$. Adding $30$ to each side of the equation $d - 30 = 0$ yields $d = 30$. Subtracting $30$ from each side of the equation $d + 30 = 0$ yields $d = -30$. Therefore, the solutions to the given equation are $-30$ and $30$. Note that -30 and 30 are examples of ways to enter a correct answer.$EXPL$ WHERE id = '3d7d7534' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. By the zero-product property, if $(x-4)(x+2)(x-1) = 0$, then $x - 4 = 0$, $x + 2 = 0$, or $x - 1 = 0$. Solving each of these equations for $x$ yields $x = 4$, $x = -2$, or $x = 1$. The product of these solutions is $(4)(-2)(1) = -8$.

Choice A is incorrect and may result from sign errors made when solving the given equation. Choice B is incorrect and may result from finding the sum, not the product, of the solutions. Choice C is incorrect and may result from finding the sum, not the product, of the solutions in addition to making sign errors when solving the given equation.$EXPL$ WHERE id = '911383f2' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Since $\frac{x+5}{x+5}$ is equivalent to 1, the right-hand side of the given equation can be rewritten as $\frac{x+5}{x+5} - \frac{1}{x+5}$, or $\frac{x+4}{x+5}$. Since the left- and right-hand sides of the equation $\frac{2(x+1)}{x+5} = \frac{x+4}{x+5}$ have the same denominator, it follows that $2(x+1) = x + 4$. Applying the distributive property of multiplication to the expression $2(x+1)$ yields $2(x) + 2(1)$, or $2x + 2$. Therefore, $2x + 2 = x + 4$. Subtracting $x$ and $2$ from both sides of this equation yields $x = 2$.

Choices A, C, and D are incorrect. If $x = 0$, then $\frac{2(0+1)}{0+5} = 1 - \frac{1}{0+5}$. This can be rewritten as $\frac{2}{5} = \frac{4}{5}$, which is a false statement. Therefore, $0$ isn't a solution to the given equation. Substituting $3$ and $5$ into the given equation yields similarly false statements.$EXPL$ WHERE id = 'b80d10d7' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is either 0 or 3. For an ordered pair to satisfy a system of equations, both the $x$- and $y$-values of the ordered pair must satisfy each equation in the system. Both expressions on the right-hand side of the given equations are equal to $y$, therefore it follows that both expressions on the right-hand side of the equations are equal to each other: $x^2 - 4x + 4 = 4 - x$. This equation can be rewritten as $x^2 - 3x = 0$, and then through factoring, the equation becomes $x(x-3) = 0$. Because the product of the two factors is equal to 0, it can be concluded that either $x = 0$ or $x - 3 = 0$, or rather, $x = 0$ or $x = 3$. Note that 0 and 3 are examples of ways to enter a correct answer.$EXPL$ WHERE id = 'fcdf87b7' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Adding $y$ to each side of the second equation in the given system of equations yields $8x + 16 = y$. Substituting $8x + 16$ for $y$ in the first equation yields $x^2 + 8x + 16 + 10 = 10$. Subtracting $10$ from each side of this equation yields $x^2 + 8x + 16 = 0$. This equation can be rewritten as $(x+4)^2 = 0$. Taking the square root of each side of this equation yields $x + 4 = 0$. Subtracting $4$ from each side of this equation yields $x = -4$. Therefore, the value of $x$ is $-4$.

Choice A is incorrect. This is the value of $y$, not $x$.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '3148fe3e' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that $p$ represents the period of the ocean wave, so the equation $s = \frac{3}{2}p$ can be solved for $p$ to represent the period of the wave in terms of the speed of the wave. Multiplying both sides of the equation by the reciprocal of $\frac{3}{2}$ will isolate $p$. This yields $\frac{2}{3}s = \frac{2}{3}\left(\frac{3}{2}p\right)$, which simplifies to $\frac{2}{3}s = p$. Therefore, $p = \frac{2}{3}s$.

Choices B, C, and D are incorrect and may result from errors made when rearranging the equation to solve for $p$.$EXPL$ WHERE id = '652054da' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Dividing each side of the given equation by $4$ yields $\sqrt{2x} = 4$. Squaring both sides of this equation yields $2x = 16$. Multiplying each side of this equation by $3$ yields $6x = 48$. Therefore, the value of $6x$ is $48$.

Choice A is incorrect. This is the value of $3x$, not $6x$.

Choice C is incorrect. This is the value of $9x$, not $6x$.

Choice D is incorrect. This is the value of $12x$, not $6x$.$EXPL$ WHERE id = '0380bbdc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. To express $4j + 9$ in terms of $p$ and $k$, the given equation must be solved for $4j + 9$. Since it's given that $j$ is a positive number, $4j + 9$ is not equal to zero. Therefore, multiplying both sides of the given equation by $4j + 9$ yields the equivalent equation $p(4j + 9) = k$. Since it's given that $p$ is a positive number, $p$ is not equal to zero. Therefore, dividing each side of the equation $p(4j + 9) = k$ by $p$ yields the equivalent equation $4j + 9 = \frac{k}{p}$.

Choice B is incorrect. This equation is equivalent to $p = \frac{4j + 9}{k}$.

Choice C is incorrect. This equation is equivalent to $p = k - 4j - 9$.

Choice D is incorrect. This equation is equivalent to $p = k(4j + 9)$.$EXPL$ WHERE id = '95ed0b69' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is 1. The point of intersection of the graphs of the given equations is the solution to the system of the two equations. Since $y = (x-1)^2$ and $y = 2x - 3$, it follows that $(x-1)^2 = 2x - 3$, or $(x-1)(x-1) = 2x - 3$. Applying the distributive property to the left-hand side of this equation yields $x^2 - 2x + 1 = 2x - 3$. Subtracting $2x$ from and adding $3$ to both sides of this equation yields $x^2 - 4x + 4 = 0$. Factoring the left-hand side of this equation yields $(x-2)(x-2) = 0$. By the zero product property, if $(x-2)(x-2) = 0$, it follows that $x - 2 = 0$. Adding $2$ to both sides of $x - 2 = 0$ yields $x = 2$. Substituting $2$ for $x$ in either of the given equations yields $y = 1$. For example, substituting $2$ for $x$ in the second given equation yields $y = 2(2) - 3$, or $y = 1$. Therefore, the point of intersection of the graphs of the given equations is $(2, 1)$. The $y$-coordinate of this point is $1$.$EXPL$ WHERE id = '6e02cd78' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. Subtracting $14j$ from each side of the given equation results in $5k = m - 14j$. Dividing each side of this equation by $5$ results in $k = \frac{m - 14j}{5}$.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '11ccf3e1' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Multiplying each side of the given equation by $-16$ yields $64x^2 + 112x = 576$. To complete the square, adding $49$ to each side of this equation yields $64x^2 + 112x + 49 = 576 + 49$, or $(8x + 7)^2 = 625$. Taking the square root of each side of this equation yields two equations: $8x + 7 = 25$ and $8x + 7 = -25$. Subtracting $7$ from each side of the equation $8x + 7 = 25$ yields $8x = 18$. Dividing each side of this equation by $8$ yields $x = \frac{18}{8}$, or $x = \frac{9}{4}$. Therefore, $\frac{9}{4}$ is a solution to the given equation. Subtracting $7$ from each side of the equation $8x + 7 = -25$ yields $8x = -32$. Dividing each side of this equation by $8$ yields $x = -4$. Therefore, the given equation has two solutions, $\frac{9}{4}$ and $-4$. Since $\frac{9}{4}$ is positive, it follows that $\frac{9}{4}$ is the positive solution to the given equation.

Alternate approach: Adding $4x^2$ and $7x$ to each side of the given equation yields $0 = 4x^2 + 7x - 36$. The right-hand side of this equation can be rewritten as $4x^2 + 16x - 9x - 36$. Factoring out the common factor of $4x$ from the first two terms of this expression and the common factor of $-9$ from the second two terms yields $4x(x + 4) - 9(x + 4)$. Factoring out the common factor of $(x + 4)$ from these two terms yields the expression $(4x - 9)(x + 4)$. Since this expression is equal to $0$, it follows that either $4x - 9 = 0$ or $x + 4 = 0$. Adding $9$ to each side of the equation $4x - 9 = 0$ yields $4x = 9$. Dividing each side of this equation by $4$ yields $x = \frac{9}{4}$. Therefore, $\frac{9}{4}$ is a positive solution to the given equation. Subtracting $4$ from each side of the equation $x + 4 = 0$ yields $x = -4$. Therefore, the given equation has two solutions, $\frac{9}{4}$ and $-4$. Since $\frac{9}{4}$ is positive, it follows that $\frac{9}{4}$ is the positive solution to the given equation.

Choice A is incorrect. Substituting $\frac{7}{4}$ for $x$ in the given equation yields $-\frac{49}{2} = -36$, which is false.

Choice C is incorrect. Substituting $4$ for $x$ in the given equation yields $-92 = -36$, which is false.

Choice D is incorrect. Substituting $7$ for $x$ in the given equation yields $-245 = -36$, which is false.$EXPL$ WHERE id = '13e57f0a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. Applying the distributive property on the left- and right-hand sides of the given equation yields $x^2 + 2x + 3x + 6 = x^2 - 2x - 3x + 6 + 10$, or $x^2 + 5x + 6 = x^2 - 5x + 16$. Subtracting $x^2$ from and adding $5x$ to both sides of this equation yields $10x + 6 = 16$. Subtracting 6 from both sides of this equation and then dividing both sides by 10 yields $x = 1$.

Choices B, C, and D are incorrect. Substituting 0, $-2$, or $-5$ for $x$ in the given equation will result in a false statement. If $x = 0$, the given equation becomes $6 = 16$; if $x = -2$, the given equation becomes $0 = 30$; and if $x = -5$, the given equation becomes $6 = 66$. Therefore, the values 0, $-2$, and $-5$ aren't solutions to the given equation.$EXPL$ WHERE id = '802549ac' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The graph of a quadratic equation in the form $y = x^2 + c$ has its vertex at $(0, c)$. The first equation in the given system of equations is $y = x^2 + 1.7$, so the graph of this quadratic equation has its vertex at $(0, 1.7)$. The graph of a linear equation of the form $y = b - x$ has a slope of $-1$ and a $y$-intercept at $(0, b)$. The second equation in the given system of equations is $y = 1.7 - x$, so the graph of this linear equation has a slope of $-1$ and a $y$-intercept at $(0, 1.7)$. Of the choices, only choice A has the graph of a quadratic equation with its vertex at $(0, 1.7)$ and the graph of a linear equation with a slope of $-1$ and a $y$-intercept at $(0, 1.7)$.

Choice B is incorrect. This graph represents a system in which the second equation is $y = 1.7 + x$, not $y = 1.7 - x$.

Choice C is incorrect. This graph represents a system in which the first equation is $y = (x + 1.7)^2$, not $y = x^2 + 1.7$.

Choice D is incorrect. This graph represents a system in which the first equation is $y = (x + 1.7)^2$, not $y = x^2 + 1.7$, and the second equation is $y = 1.7 + x$, not $y = 1.7 - x$.$EXPL$ WHERE id = '75a32330' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is either 7, 8, or 13. Since the given equation has two integer solutions, the expression on the left-hand side of this equation can be factored as $(x + c)(x + d)$, where $c$ and $d$ are also integers. The product of $c$ and $d$ must equal the constant term of the original quadratic expression, which is 12. Additionally, the sum of $c$ and $d$ must be a negative number since it's given that $a > 0$, but the sign preceding $a$ in the given equation is negative. The possible pairs of values for $c$ and $d$ that satisfy both of these conditions are $-4$ and $-3$, $-6$ and $-2$, and $-12$ and $-1$. Since the value of $-a$ is the sum of $c$ and $d$, the possible values of $-a$ are $-4 + (-3) = -7$, $-6 + (-2) = -8$, and $-12 + (-1) = -13$. It follows that the possible values of $a$ are 7, 8, and 13. Note that 7, 8, and 13 are examples of ways to enter a correct answer.$EXPL$ WHERE id = 'a4f61d75' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The left-hand side of the given equation can be factored as $(5x + 3)(x - 8)$. Therefore, the given equation, $5x^2 - 37x - 24 = 0$, can be written as $(5x + 3)(x - 8) = 0$. Applying the zero product property to this equation yields $5x + 3 = 0$ and $x - 8 = 0$. Subtracting $3$ from both sides of the equation $5x + 3 = 0$ yields $5x = -3$. Dividing both sides of this equation by $5$ yields $x = -\frac{3}{5}$. Adding $8$ to both sides of the equation $x - 8 = 0$ yields $x = 8$. Therefore, the two solutions to the given equation, $5x^2 - 37x - 24 = 0$, are $-\frac{3}{5}$ and $8$. It follows that $8$ is the positive solution to the given equation.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '062f86db' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is either $2$ or $-12$. The left-hand side of the given equation can be rewritten by factoring. The two values that multiply to $-24$ and add to $10$ are $12$ and $-2$. It follows that the given equation can be rewritten as $(z + 12)(z - 2) = 0$. Setting each factor equal to $0$ yields two equations: $z + 12 = 0$ and $z - 2 = 0$. Subtracting $12$ from both sides of the equation $z + 12 = 0$ results in $z = -12$. Adding $2$ to both sides of the equation $z - 2 = 0$ results in $z = 2$. Note that 2 and -12 are examples of ways to enter a correct answer.$EXPL$ WHERE id = '717a1964' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Applying the zero product property to the given equation yields $3x = 0$, $x - 4 = 0$, and $x + 5 = 0$. Dividing each side of the equation $3x = 0$ by $3$ yields $x = 0$. Adding $4$ to each side of the equation $x - 4 = 0$ yields $x = 4$. Subtracting $5$ from each side of the equation $x + 5 = 0$ yields $x = -5$. Therefore, the solutions to the given equation are $0$, $4$, and $-5$. Thus, one of the solutions to the given equation is $0$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'fad2f98c' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Adding $40$ to both sides of the given equation yields $w^2 + 12w = 40$. To complete the square, adding $\left(\frac{12}{2}\right)^2$, or $6^2$, to both sides of this equation yields $w^2 + 12w + 6^2 = 40 + 6^2$, or $(w + 6)^2 = 76$. Taking the square root of both sides of this equation yields $w + 6 = \pm\sqrt{76}$, or $w + 6 = \pm 2\sqrt{19}$. Subtracting $6$ from both sides of this equation yields $w = -6 \pm 2\sqrt{19}$. Therefore, the solutions to the given equation are $-6 + 2\sqrt{19}$ and $-6 - 2\sqrt{19}$. Of these two solutions, only $-6 + 2\sqrt{19}$ is given as a choice.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'a267bd29' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. To express $T$ in terms of $v$, subtract $331.3$ from both sides of the equation, which gives $v - 331.3 = 0.606T$. Dividing both sides of the equation by $0.606$ gives $\frac{v - 331.3}{0.606} = T$.

Choices A, B, and C are incorrect and are the result of incorrect steps while solving for $T$.$EXPL$ WHERE id = '630897df' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. To express $n$ in terms of $p$, the given equation must be solved for $n$. Subtracting $9$ from both sides of the given equation yields $p - 9 = \frac{14}{n}$. Since $n$ is not equal to $0$, multiplying both sides of this equation by $n$ yields $(p - 9)(n) = 14$. It's given that $p > 9$, which means $p - 9$ is not equal to $0$. Therefore, dividing both sides of $(p - 9)(n) = 14$ by $(p - 9)$ yields $\frac{(p-9)(n)}{p-9} = \frac{14}{p-9}$, or $n = \frac{14}{p-9}$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '29ed5d39' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The second equation in the given system of equations is $y = 6x - 12$. Substituting $6x - 12$ for $y$ in the first equation of the given system yields $6x - 12 = (x - 2)(x + 4)$. Factoring $6$ out of the left-hand side of this equation yields $6(x - 2) = (x - 2)(x + 4)$. An expression with a factor of the form $(x - a)$ is equal to zero when $x = a$. Each side of this equation has a factor of $(x - 2)$, so each side of the equation is equal to zero when $x = 2$. Substituting $2$ for $x$ into the equation $6(x - 2) = (x - 2)(x + 4)$ yields $6(2 - 2) = (2 - 2)(2 + 4)$, or $0 = 0$, which is true. Substituting $2$ for $x$ into the second equation in the given system of equations yields $y = 6(2) - 12$, or $y = 0$. Therefore, the solution to the system of equations is the ordered pair $(2, 0)$.

Choice A is incorrect and may result from switching the order of the solutions for $x$ and $y$.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '895628b5' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Multiplying each side of the given equation by $y$ yields the equivalent equation $\frac{y}{7b} = 11x$. Dividing each side of this equation by $11$ yields $\frac{y}{77b} = x$, or $x = \frac{y}{77b}$.

Choice A is incorrect. This equation is not equivalent to the given equation.

Choice B is incorrect. This equation is not equivalent to the given equation.

Choice D is incorrect. This equation is not equivalent to the given equation.$EXPL$ WHERE id = '8f65cddc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Since a product of two factors is equal to $0$ if and only if at least one of the factors is $0$, either $5x + 4 = 0$ or $2x - 5 = 0$. Subtracting $4$ from each side of the equation $5x + 4 = 0$ yields $5x = -4$. Dividing each side of this equation by $5$ yields $x = -\frac{4}{5}$. Adding $5$ to each side of the equation $2x - 5 = 0$ yields $2x = 5$. Dividing each side of this equation by $2$ yields $x = \frac{5}{2}$. It follows that the solutions to the given equation are $-\frac{4}{5}$ and $\frac{5}{2}$. Therefore, $-\frac{4}{5}$ is a solution to the given equation.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '2926cc6d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Since the left-hand side of the given equation has a factor of $x + 9$ in both the numerator and the denominator, the solution to the given equation can be found by solving the equation $x - 9 = 7$. Adding $9$ to both sides of this equation yields $x = 16$. Substituting $16$ for $x$ in the given equation yields $\frac{(16+9)(16-9)}{16+9} = 7$, or $7 = 7$. Therefore, the solution to the given equation is $16$.

Choice A is incorrect. Substituting $7$ for $x$ in the given equation yields $\frac{(7+9)(7-9)}{7+9} = 7$, or $-2 = 7$, which is false.

Choice B is incorrect. Substituting $9$ for $x$ in the given equation yields $\frac{(9+9)(9-9)}{9+9} = 7$, or $0 = 7$, which is false.

Choice D is incorrect. Substituting $63$ for $x$ in the given equation yields $\frac{(63+9)(63-9)}{63+9} = 7$, or $54 = 7$, which is false.$EXPL$ WHERE id = '5ae4803e' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The hematocrit can be expressed in terms of the blood volume and the plasma volume by solving the given equation $V_B = \frac{V_P}{1 - H}$ for $H$. Multiplying both sides of this equation by $(1 - H)$ yields $V_B(1 - H) = V_P$. Dividing both sides by $V_B$ yields $1 - H = \frac{V_P}{V_B}$. Subtracting $1$ from both sides yields $-H = -1 + \frac{V_P}{V_B}$. Dividing both sides by $-1$ yields $H = 1 - \frac{V_P}{V_B}$.

Choices B, C, and D are incorrect and may result from errors made when manipulating the equation.$EXPL$ WHERE id = 'c77ef2fb' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $-9$. Since $w$ is in the denominator of a fraction in the given equation, $w$ can't be equal to $0$. Since $w$ isn't equal to $0$, multiplying both sides of the given equation by $w$ yields an equivalent equation, $-54 = 6w$. Dividing both sides of this equation by $6$ yields $-9 = w$. Therefore, $-9$ is the solution to the given equation.$EXPL$ WHERE id = '5ae186b4' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is either 8 or 9. The first equation can be rewritten as $y = 17 - x$. Substituting $17 - x$ for $y$ in the second equation gives $x(17 - x) = 72$. By applying the distributive property, this can be rewritten as $17x - x^2 = 72$. Subtracting 72 from both sides of the equation yields $x^2 - 17x + 72 = 0$. Factoring the left-hand side of this equation yields $(x - 8)(x - 9) = 0$. Applying the Zero Product Property, it follows that $x - 8 = 0$ and $x - 9 = 0$. Solving each equation for $x$ yields $x = 8$ and $x = 9$ respectively. Note that 8 and 9 are examples of ways to enter a correct answer.$EXPL$ WHERE id = '364a2d25' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Subtracting $b$ from each side of the given equation yields $12t = c - b$. Therefore, the expression $12t$ correctly expresses the value of $c - b$ in terms of $t$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'a1262cdb' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. Solutions to the given system of equations are ordered pairs $(x, y)$ that satisfy both equations in the system. Adding the left-hand and right-hand sides of the equations in the system yields $x^2 + y = 6x + -6x + y + 36$, or $x^2 + y = y + 36$. Subtracting $y$ from both sides of this equation yields $x^2 = 36$. Taking the square root of both sides of this equation yields $x = 6$ and $x = -6$. Therefore, there are two solutions to this system of equations, one with an $x$-coordinate of 6 and the other with an $x$-coordinate of $-6$. Substituting 6 for $x$ in the second equation yields $y = -6(6) + 36$, or $y = 0$; therefore, one solution is $(6, 0)$. Similarly, substituting $-6$ for $x$ in the second equation yields $y = -6(-6) + 36$, or $y = 72$; therefore, the other solution is $(-6, 72)$. It follows then that if $(x, y)$ is a solution to the system, then possible values of $xy$ are $(6)(0) = 0$ and $(-6)(72) = -432$. Only 0 is among the given choices.

Choice B is incorrect. This is the $x$-coordinate of one of the solutions, $(6, 0)$. Choice C is incorrect and may result from conceptual or computational errors. Choice D is incorrect. This is the square of the $x$-coordinate of one of the solutions, $(6, 0)$.$EXPL$ WHERE id = '0980fcdd' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is 3. The solution to the given equation can be found by factoring the quadratic expression. The factors can be determined by finding two numbers with a sum of 1 and a product of $-12$. The two numbers that meet these constraints are 4 and $-3$. Therefore, the given equation can be rewritten as $(x + 4)(x - 3) = 0$. It follows that the solutions to the equation are $x = -4$ or $x = 3$. Since it is given that $a > 0$, $a$ must equal 3.$EXPL$ WHERE id = '87a3de81' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $5$. The given quadratic equation can be rewritten in factored form as $(x - 8)(x + 3) = 0$. Based on the zero product property, it follows that $x - 8 = 0$ or $x + 3 = 0$. Adding $8$ to both sides of the equation $x - 8 = 0$ yields $x = 8$. Subtracting $3$ from both sides of the equation $x + 3 = 0$ yields $x = -3$. Therefore, the solutions to the given equation are $8$ and $-3$. It follows that the sum of the solutions to the given equation is $8 + (-3)$, or $5$.$EXPL$ WHERE id = '4b6f0a3f' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. To express the value of the property in terms of the property tax, the given equation must be solved for $P$. Multiplying both sides of the equation by 100 gives $100T = P - 40{,}000$. Adding 40,000 to both sides of the equation gives $100T + 40{,}000 = P$. Therefore, $P = 100T + 40{,}000$.

Choice A is incorrect and may result from multiplying 40,000 by 0.01, then subtracting 400 from, instead of adding 400 to, the left-hand side of the equation. Choice B is incorrect and may result from multiplying 40,000 by 0.01. Choice C is incorrect and may result from subtracting instead of adding 40,000 from the left-hand side of the equation.$EXPL$ WHERE id = '2683b5db' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that the values of $P$, $N$, and $C$ are positive. Therefore, dividing each side of the given equation by $N$ yields $\frac{P}{N} = 19 - C$. Subtracting $19$ from each side of this equation yields $\frac{P}{N} - 19 = -C$. Dividing each side of this equation by $-1$ yields $19 - \frac{P}{N} = C$, or $C = 19 - \frac{P}{N}$.

Choice A is incorrect. This equation is equivalent to $P = NC - 19$, not $P = N(19 - C)$.

Choice B is incorrect. This equation is equivalent to $P = 19 - NC$, not $P = N(19 - C)$.

Choice C is incorrect. This equation is equivalent to $P = N(C - 19)$, not $P = N(19 - C)$.$EXPL$ WHERE id = '40f2e601' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. To write the formula as $T$ in terms of $m$, $v$, and $L$ means to isolate $T$ on one side of the equation. First, multiply both sides of the equation by $m$, which gives $mv^2 = \frac{mLT}{m}$, which simplifies to $mv^2 = LT$. Next, divide both sides of the equation by $L$, which gives $\frac{mv^2}{L} = \frac{LT}{L}$, which simplifies to $T = \frac{mv^2}{L}$.

Choices B, C, and D are incorrect and may be the result of incorrectly applying operations to each side of the equation.$EXPL$ WHERE id = '2f958af9' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. Substituting $x^2$ for $y$ in the second equation gives $2(x^2) + 6 = 2(x + 3)$. This equation can be solved as follows: Applying the distributive property gives $2x^2 + 6 = 2x + 6$. Subtracting $2x$ and $6$ from both sides of the equation gives $2x^2 + 6 - 2x - 6 = 0$. Combining like terms gives $2x^2 - 2x = 0$. Factoring both terms on the left side of the equation by $2x$ gives $2x(x - 1) = 0$. Thus, $x = 0$ and $x = 1$ are the solutions to the system. Since $x > 0$, only $x = 1$ needs to be considered. The value of $y$ when $x = 1$ is $y = x^2 = 1^2 = 1$. Therefore, the value of $xy$ is $(1)(1) = 1$.

Choices B, C, and D are incorrect and likely result from a computational or conceptual error when solving this system of equations.$EXPL$ WHERE id = '876a731c' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $5$. Multiplying both sides of the given equation by $x + 6$ results in $55 = x(x + 6)$. Applying the distributive property of multiplication to the right-hand side of this equation results in $55 = x^2 + 6x$. Subtracting $55$ from both sides of this equation results in $0 = x^2 + 6x - 55$. The right-hand side of this equation can be rewritten by factoring. The two values that multiply to $-55$ and add to $6$ are $11$ and $-5$. It follows that the equation $0 = x^2 + 6x - 55$ can be rewritten as $0 = (x + 11)(x - 5)$. Setting each factor equal to $0$ yields two equations: $x + 11 = 0$ and $x - 5 = 0$. Subtracting $11$ from both sides of the equation $x + 11 = 0$ results in $x = -11$. Adding $5$ to both sides of the equation $x - 5 = 0$ results in $x = 5$. Therefore, the positive solution to the given equation is $5$.$EXPL$ WHERE id = 'bef4b1c6' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The quadratic formula, $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$, can be used to find the solutions to an equation in the form $ax^2 + bx + c = 0$. In the given equation, $a = 6$, $b = 5$, and $c = -7$. Substituting these values into the quadratic formula gives $\frac{-5 \pm \sqrt{5^2 - 4(6)(-7)}}{2(6)}$, or $\frac{-5 \pm \sqrt{25 + 168}}{12}$.

Choice B is incorrect and may result from using $\frac{-a \pm \sqrt{b^2 - 4ac}}{2a}$ as the quadratic formula. Choice C is incorrect and may result from using $\frac{-b \pm \sqrt{a^2 + 4ac}}{2a}$ as the quadratic formula. Choice D is incorrect and may result from using $\frac{-a \pm \sqrt{a^2 + 4ac}}{2a}$ as the quadratic formula.$EXPL$ WHERE id = '928498f3' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $4$. The left-hand side of the given equation can be factored as $(7x + 8)(x - 4)$. Therefore, the given equation, $7x^2 - 20x - 32 = 0$, can be written as $(7x + 8)(x - 4) = 0$. Applying the zero product property to this equation yields $7x + 8 = 0$ and $x - 4 = 0$. Subtracting $8$ from both sides of the equation $7x + 8 = 0$ yields $7x = -8$. Dividing both sides of this equation by $7$ yields $x = -\frac{8}{7}$. Adding $4$ to both sides of the equation $x - 4 = 0$ yields $x = 4$. Therefore, the two solutions to the given equation, $7x^2 - 20x - 32 = 0$, are $-\frac{8}{7}$ and $4$. It follows that $4$ is the positive solution to the given equation.$EXPL$ WHERE id = 'f76c1858' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $99$. In the given system of equations, the second equation is $x + 8 = 11$. Subtracting $8$ from both sides of this equation yields $x = 3$. In the given system of equations, the first equation is $y = x^2 + 14x + 48$. Substituting $3$ for $x$ in this equation yields $y = (3)^2 + 14(3) + 48$, or $y = 99$. Therefore, the solution to the given system of equations is $(x, y) = (3, 99)$. Thus, the value of $y$ is $99$.$EXPL$ WHERE id = 'e8779461' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Multiplying both sides of the given equation by $x$ yields $42 = 7x^2$. Therefore, the value of $7x^2$ is $42$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '09e5e4d3' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Multiplying both sides of the given equation by $y$ yields $y(b - 72) = x$. Distributing on the left-hand side of this equation yields $by - 72y = x$, or $x = by - 72y$. Therefore, the equation $x = by - 72y$ correctly expresses $x$ in terms of $b$ and $y$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '6acdcece' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $6$. It's given that $y = 4x$ and $y = x^2 - 12$. Since $y = 4x$, substituting $4x$ for $y$ in the second equation of the given system yields $4x = x^2 - 12$. Subtracting $4x$ from both sides of this equation yields $0 = x^2 - 4x - 12$. This equation can be rewritten as $0 = (x - 6)(x + 2)$. By the zero product property, $x - 6 = 0$ or $x + 2 = 0$. Adding $6$ to both sides of the equation $x - 6 = 0$ yields $x = 6$. Subtracting $2$ from both sides of the equation $x + 2 = 0$ yields $x = -2$. Therefore, solutions to the given system of equations occur when $x = 6$ and when $x = -2$. It's given that a solution to the given system of equations is $(x, y)$, where $x > 0$. Since $6$ is greater than $0$, it follows that the value of $x$ is $6$.$EXPL$ WHERE id = '30a07668' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The two equations form a system of equations, and the solutions to the system correspond to the points of intersection of the graphs. The solutions to the system can be found by substitution. Since the second equation gives $y = 3$, substituting $3$ for $y$ in the first equation gives $3 = x^2 - 1$. Adding $1$ to both sides of the equation gives $4 = x^2$. Solving by taking the square root of both sides of the equation gives $x = \pm 2$. Since $y = 3$ for all values of $x$ for the second equation, the solutions are $(2, 3)$ and $(-2, 3)$. Therefore, the points of intersection of the two graphs are $(2, 3)$ and $(-2, 3)$.

Choices B, C, and D are incorrect and may be the result of calculation errors.$EXPL$ WHERE id = '2d2ab76b' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. To express $a$ in terms of $b$ and $x$, the given equation can be rewritten such that $a$ is isolated on one side of the equation. Since it's given that $b$ is a positive number, $b + 9$ is not equal to zero. Therefore, dividing both sides of the given equation by $8(b + 9)$ yields the equivalent equation $\frac{x}{8(b+9)} = a$, or $a = \frac{x}{8(b+9)}$.

Choice A is incorrect. This equation is equivalent to $x = 8(a + (b + 9))$.

Choice C is incorrect. This equation is equivalent to $x = \frac{8(b+9)}{a}$.

Choice D is incorrect. This equation is equivalent to $x = \frac{a}{8(b+9)}$.$EXPL$ WHERE id = 'be1b8c74' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It is given that the constants $a$ and $c$ are both positive; therefore, the graph of the given quadratic equation is a parabola that opens up with a vertex on the $y$-axis at a point below the $x$-axis. The graph of the second equation provided is a horizontal line that lies above the $x$-axis. A horizontal line above the $x$-axis will intersect a parabola that opens up and has a vertex below the $x$-axis in exactly two points.

Choices A, B, and D are incorrect and are the result of not understanding the relationships of the graphs of the two equations given. Choice A is incorrect because the two graphs intersect. Choice B is incorrect because in order for there to be only one intersection point, the horizontal line would have to intersect the parabola at the vertex, but the vertex is below the $x$-axis and the line is above the $x$-axis. Choice D is incorrect because a line cannot intersect a parabola in more than two points.$EXPL$ WHERE id = 'f5247e52' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $-3$. Dividing both sides of the given equation by $38$ yields $x^2 = 9$. Taking the square root of both sides of this equation yields the solutions $x = 3$ and $x = -3$. Therefore, the negative solution to the given equation is $-3$.$EXPL$ WHERE id = '3b4b8831' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $28$. The given absolute value equation can be rewritten as two linear equations: $4x - 4 = 112$ and $-(4x - 4) = 112$, or $4x - 4 = -112$. Adding $4$ to both sides of the equation $4x - 4 = 112$ results in $4x = 116$. Dividing both sides of this equation by $4$ results in $x = 29$. Adding $4$ to both sides of the equation $4x - 4 = -112$ results in $4x = -108$. Dividing both sides of this equation by $4$ results in $x = -27$. Therefore, the two values of $x - 1$ are $29 - 1$, or $28$, and $-27 - 1$, or $-28$. Thus, the positive value of $x - 1$ is $28$.

Alternate approach: The given equation can be rewritten as $|4(x - 1)| = 112$, which is equivalent to $4|x - 1| = 112$. Dividing both sides of this equation by $4$ yields $|x - 1| = 28$. This equation can be rewritten as two linear equations: $x - 1 = 28$ and $-(x - 1) = 28$, or $x - 1 = -28$. Therefore, the positive value of $x - 1$ is $28$.$EXPL$ WHERE id = 'da602115' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is 2.5. After hitting the ground once, the ball bounces to $20.0 \div 2 = 10.0$ feet. After hitting the ground a second time, the ball bounces to $10.0 \div 2 = 5.0$ feet. After hitting the ground for the third time, the ball bounces to $5.0 \div 2 = 2.5$ feet. Note that 2.5 and 5/2 are examples of ways to enter a correct answer.$EXPL$ WHERE id = '100030d9' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Since the number of bacteria doubles every day, the relationship between $t$ and $y$ can be represented by an exponential equation of the form $y = a(b)^t$, where $a$ is the number of bacteria at the start of the observation and the number of bacteria increases by a factor of $b$ every day. It's given that there are $44{,}000$ bacteria at the start of the observation. Therefore, $a = 44{,}000$. It's also given that the number of bacteria doubles, or increases by a factor of $2$, every day. Therefore, $b = 2$. Substituting $44{,}000$ for $a$ and $2$ for $b$ in the equation $y = a(b)^t$ yields $y = 44{,}000(2)^t$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect. This equation represents a situation where the number of bacteria is decreasing by half, not doubling, every day.$EXPL$ WHERE id = '7ba694f3' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that $y = f(x)$. The $x$-intercepts of a graph in the $xy$-plane are the points where $y = 0$. Thus, for an $x$-intercept of the graph of function $f$, $0 = f(x)$. Substituting $0$ for $f(x)$ in the equation $f(x) = x^2 - 18x - 360$ yields $0 = x^2 - 18x - 360$. Factoring the right-hand side of this equation yields $0 = (x + 12)(x - 30)$. By the zero product property, $x + 12 = 0$ and $x - 30 = 0$. Subtracting $12$ from both sides of the equation $x + 12 = 0$ yields $x = -12$. Adding $30$ to both sides of the equation $x - 30 = 0$ yields $x = 30$. Therefore, the $x$-intercepts of the graph of $y = f(x)$ are $(-12, 0)$ and $(30, 0)$. Of these two $x$-intercepts, only $(-12, 0)$ is given as a choice.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'c7a187a7' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. If the graph of $y = g(x)$ is the result of shifting the graph of $y = f(x)$ down $k$ units in the $xy$-plane, the function $g$ can be defined by an equation of the form $g(x) = f(x) - k$. It's given that $f(x) = 7x^3$ and the graph of $y = g(x)$ is the result of shifting the graph of $y = f(x)$ down $2$ units. Substituting $7x^3$ for $f(x)$ and $2$ for $k$ in the equation $g(x) = f(x) - k$ yields $g(x) = 7x^3 - 2$.

Choice A is incorrect and may result from conceptual errors.

Choice B is incorrect and may result from conceptual errors.

Choice C is incorrect. This equation defines a function $g$ for which the graph of $y = g(x)$ is the result of shifting the graph of $y = f(x)$ up, not down, $2$ units.$EXPL$ WHERE id = 'a26c29f7' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that the table shows three values of $x$ and their corresponding values of $y$ for the equation $y = 4(2)^x + 3$. It's also given that when $x = 3$ the corresponding value of $y$ is $a$, and $a$ is a constant. Substituting $3$ for $x$ and $a$ for $y$ in the given equation yields $a = 4(2)^3 + 3$, or $a = 35$. Therefore, the value of $a$ is $35$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '99269e03' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Let $x$ be the number of years after 1985. It follows that $\frac{x}{2}$ represents the number of 2-year periods that will occur within an $x$-year period. According to Moore's law, every 2 years, the number of transistors included on microprocessors is estimated to double. Therefore, $x$ years after 1985, the number of transistors will double $\frac{x}{2}$ times. Since the number of transistors included on a microprocessor was 275,000, or .275 million, in 1985, the estimated number of transistors, in millions, included $x$ years after 1985 can be modeled as $0.275 \cdot 2^{\frac{x}{2}}$. The year in which the number of transistors is estimated to be 1.1 million is represented by the value of $x$ when $1.1 = 0.275 \cdot 2^{\frac{x}{2}}$. Dividing both sides of this equation by .275 yields $4 = 2^{\frac{x}{2}}$, which can be rewritten as $2^2 = 2^{\frac{x}{2}}$. Since the exponential equation has equal bases on each side, it follows that the exponents must also be equal: $2 = \frac{x}{2}$. Multiplying both sides of the equation $2 = \frac{x}{2}$ by 2 yields $x = 4$. Therefore, according to Moore's law, 4 years after 1985, or in 1989, the number of transistors included on microprocessors is estimated to reach 1.1 million.

Alternate approach: According to Moore's law, 2 years after 1985 (in 1987), the number of transistors included on a microprocessor is estimated to be $2 \cdot 275{,}000$, or 550,000, and 2 years after 1987 (in 1989), the number of transistors included on microprocessors is estimated to be $2 \cdot 550{,}000$, or 1,100,000. Therefore, the year that Moore's law estimates the number of transistors on microprocessors to reach 1.1 million is 1989.

Choices A, C, and D are incorrect. According to Moore's law, the number of transistors included on microprocessors is estimated to reach 550,000 in 1987, 2.2 million in 1991, and about 6.2 million in 1994.$EXPL$ WHERE id = 'e1391dd6' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The value of $f(0)$ is the value of $f(x)$ when $x = 0$. Substituting $0$ for $x$ in the given function yields $f(0) = 270(0.1)^0$, or $f(0) = 270(1)$, which is equivalent to $f(0) = 270$. Therefore, the value of $f(0)$ is $270$.

Choice A is incorrect. This is the value of $x$, not $f(x)$.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect. This is the value of $f(1)$, not $f(0)$.$EXPL$ WHERE id = '3c600337' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that the function $f(x) = 206(1.034)^x$ models the value, in dollars, of a certain bank account by the end of each year from $1957$ through $1972$, where $x$ is the number of years after $1957$. It follows that $f(x)$ represents the estimated value, in dollars, of the bank account $x$ years after $1957$. Since the value of $f(5)$ is the value of $f(x)$ when $x = 5$, it follows that \"$f(5)$ is approximately equal to $243$\" means that $f(x)$ is approximately equal to $243$ when $x = 5$. In the given context, this means that the value of the bank account is estimated to be approximately $243$ dollars $5$ years after $1957$. Therefore, the best interpretation of the statement \"$f(5)$ is approximately equal to $243$\" in this context is the value of the bank account is estimated to be approximately $243$ dollars in $1962$.

Choice A is incorrect and may result from conceptual errors.

Choice C is incorrect and may result from conceptual errors.

Choice D is incorrect and may result from conceptual errors.$EXPL$ WHERE id = '4209aefe' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. On the graph shown, the $y$-axis represents estimated population, in thousands. The graph shows that when $x = 0$, the $y$-coordinate is $6$. Therefore, the estimated population at $x = 0$ is $6$ thousand. The graph also shows that when $x = 1$, the $y$-coordinate is $9$. Therefore, the estimated population at $x = 1$ is $9$ thousand. Dividing $9$ thousand by $6$ thousand yields $1.5$; therefore, $9$ thousand is $1.5$ times $6$ thousand. It follows that the estimated population at $x = 1$ is $1.5$ times the estimated population at $x = 0$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'f1fa0821' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The variable $t$ represents the seconds after the object is launched. Since $h(0) = 72$, this means that the height, in feet, at 0 seconds, or the initial height, is 72 feet.

Choices B, C, and D are incorrect and may be the result of misinterpreting the function in context.$EXPL$ WHERE id = '5bf0f84a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that a model predicts the population of Bergen in $2005$ was $15{,}000$. The model also predicts that each year for the next $5$ years, the population increased by $4\%$ of the previous year's population. The predicted population in one of these years can be found by multiplying the predicted population from the previous year by $1.04$. Since the predicted population in $2005$ was $15{,}000$, the predicted population $1$ year later is $15{,}000(1.04)$. The predicted population $2$ years later is this value times $1.04$, which is $15{,}000(1.04)(1.04)$, or $15{,}000(1.04)^2$. The predicted population $3$ years later is this value times $1.04$, or $15{,}000(1.04)^3$. More generally, the predicted population, $p$, $x$ years after $2005$ is represented by the equation $p = 15{,}000(1.04)^x$.

Choice A is incorrect. Substituting $0$ for $x$ in this equation indicates the predicted population in $2005$ was $0.96$ rather than $15{,}000$.

Choice B is incorrect. Substituting $0$ for $x$ in this equation indicates the predicted population in $2005$ was $1.04$ rather than $15{,}000$.

Choice C is incorrect. This equation indicates the predicted population is decreasing, rather than increasing, by $4\%$ each year.$EXPL$ WHERE id = 'c048055c' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The function $N$ is exponential, so it follows that $N(d)$ changes by a fixed percentage for each increase in $d$ by 1. Since $d$ is measured in hundreds of meters, it also follows that the number of brachiopod species changes by a fixed percentage for each increase in ocean depth by 100 meters. Since the base of the exponent in the model is 0.90, which is less than 1, the number of brachiopod species decreases as the ocean depth increases. Specifically, the number of brachiopod species at a depth of $d + 100$ meters is 90% of the number of brachiopod species at a depth of $d$ meters. This means that for each increase in ocean depth by 100 meters, the number of brachiopod species decreases by 10%.

Choices A and C are incorrect. These describe situations where the number of brachiopod species are decreasing linearly rather than exponentially. Choice B is incorrect and results from interpreting the decrease in the number of brachiopod species as 10% for every 1-meter increase in ocean depth rather than for every 100-meter increase in ocean depth.$EXPL$ WHERE id = '70ebd3d0' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The $x$-coordinate of any $y$-intercept of a graph is $0$. Substituting $0$ for $x$ in the given equation yields $g(0) = 11\left(\frac{1}{12}\right)^0$. Since any nonzero number raised to the 0th power is $1$, this gives $g(0) = 11 \cdot 1$, or $g(0) = 11$. The $y$-intercept of the graph is, therefore, the point $(0, 11)$.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '45df91ee' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is either $14$, $-5$, or $-4$. The $x$-intercepts of a graph in the $xy$-plane are the points at which the graph intersects the $x$-axis, or when the value of $y$ is $0$. Substituting $0$ for $y$ in the given equation yields $0 = 3(x - 14)(x + 5)(x + 4)$. Dividing both sides of this equation by $3$ yields $0 = (x - 14)(x + 5)(x + 4)$. Applying the zero product property to this equation yields three equations: $x - 14 = 0$, $x + 5 = 0$, and $x + 4 = 0$. Adding $14$ to both sides of the equation $x - 14 = 0$ yields $x = 14$, subtracting $5$ from both sides of the equation $x + 5 = 0$ yields $x = -5$, and subtracting $4$ from both sides of the equation $x + 4 = 0$ yields $x = -4$. Therefore, the $x$-coordinates of the $x$-intercepts of the graph of the given equation are $14$, $-5$, and $-4$. Note that 14, -5, and -4 are examples of ways to enter a correct answer.$EXPL$ WHERE id = '7f87deff' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that the expression $w(w + 29)$ represents the area, in square centimeters, of a rectangular painting, where $w$ is the width, in centimeters, of the painting. The area of a rectangle can be calculated by multiplying its length by its width. It follows that the length, in centimeters, of the painting is represented by the expression $(w + 29)$.

Choice A is incorrect. This expression represents the width, in centimeters, of the painting, not its length, in centimeters.

Choice B is incorrect. This is the difference between the length, in centimeters, and the width, in centimeters, of the painting, not its length, in centimeters.

Choice D is incorrect. This expression represents the area, in square centimeters, of the painting, not its length, in centimeters.$EXPL$ WHERE id = '97158b3a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. Since it's given that the account balance, $A(t)$, in dollars, after $t$ years can be modeled by an exponential function, it follows that function $A$ can be written in the form $A(t) = Nr^t$, where $N$ is the initial value of the function and $r$ is a constant related to the growth of the function. It's given that the initial balance of the account is \$36,100.00, so it follows that the initial value of the function, or $N$, must be $36{,}100.00$. Substituting $36{,}100.00$ for $N$ in the equation $A(t) = Nr^t$ yields $A(t) = 36{,}100.00r^t$. It's given that the account balance after $13$ years, or when $t = 13$, is \$68,071.93. It follows that $A(13) = 68{,}071.93$, or $36{,}100.00r^{13} = 68{,}071.93$. Dividing each side of the equation $36{,}100.00r^{13} = 68{,}071.93$ by $36{,}100.00$ yields $r^{13} = \frac{68{,}071.93}{36{,}100.00}$. Taking the $13$th root of both sides of this equation yields $r = \sqrt[13]{\frac{68{,}071.93}{36{,}100.00}}$, or $r$ is approximately equal to $1.05$. Substituting $1.05$ for $r$ in the equation $A(t) = 36{,}100.00r^t$ yields $A(t) = 36{,}100.00(1.05)^t$, so the equation $A(t) = 36{,}100.00(1.05)^t$ could define $A$.

Choice B is incorrect. Substituting $0$ for $t$ in this function indicates an initial balance of \$31,971.93, rather than \$36,100.00.

Choice C is incorrect. Substituting $0$ for $t$ in this function indicates an initial balance of \$31,971.93, rather than \$36,100.00. Additionally, this function indicates the account balance is decreasing, rather than increasing, over time.

Choice D is incorrect. This function indicates the account balance is decreasing, rather than increasing, over time.$EXPL$ WHERE id = 'd8ace155' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Each choice has a function with coefficient 5 and base 2, so the exponents must be analyzed. When the input value of $x$ increases, the output value of $f(x)$ decreases, so the exponent must be negative. An exponent of $-x$ yields the values in the table: $5 = 5(2^{-0})$, $\frac{5}{2} = 5(2^{-1})$, $\frac{5}{4} = 5(2^{-2})$, and $\frac{5}{8} = 5(2^{-3})$.

Choices A and B are incorrect and may result from choosing equations that yield an increasing, rather than decreasing, output value of $f(x)$ when the input value of $x$ increases. Choice C is incorrect and may result from choosing an equation that doesn't yield the values in the table.$EXPL$ WHERE id = 'dba7432e' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{11}{4}$. It's given that the function $f$ is defined by $f(x) = 5\left(\frac{1}{4} - x\right)^2 + \frac{11}{4}$. Substituting $\frac{1}{4}$ for $x$ in this equation yields $f\left(\frac{1}{4}\right) = 5\left(\frac{1}{4} - \frac{1}{4}\right)^2 + \frac{11}{4}$, which is equivalent to $f\left(\frac{1}{4}\right) = 5(0)^2 + \frac{11}{4}$, or $f\left(\frac{1}{4}\right) = \frac{11}{4}$. Therefore, the value of $f\left(\frac{1}{4}\right)$ is $\frac{11}{4}$. Note that 11/4 or 2.75 are examples of ways to enter a correct answer.$EXPL$ WHERE id = 'cbc4c163' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $11{,}875$. It's given that the exponential function $g$ is defined by $g(x) = 19 \cdot a^x$, where $a$ is a positive constant, and $g(3) = 2{,}375$. It follows that when $x = 3$, $g(x) = 2{,}375$. Substituting $3$ for $x$ and $2{,}375$ for $g(x)$ in the given equation yields $2{,}375 = 19 \cdot a^3$. Dividing each side of this equation by $19$ yields $125 = a^3$. Taking the cube root of both sides of this equation gives $a = 5$. Substituting $4$ for $x$ and $5$ for $a$ in the equation $g(x) = 19 \cdot a^x$ yields $g(4) = 19 \cdot 5^4$, or $g(4) = 11{,}875$. Therefore, the value of $g(4)$ is $11{,}875$.$EXPL$ WHERE id = 'f1c81b3b' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $18$. It's given that an egg is thrown from a rooftop and that the equation $h = -4.9t^2 + 9t + 18$ represents this situation, where $h$ is the height of the egg above the ground, in meters, $t$ seconds after it is thrown. It follows that the height, in meters, from which the egg was thrown is the value of $h$ when $t = 0$. Substituting $0$ for $t$ in the equation $h = -4.9t^2 + 9t + 18$ yields $h(0) = -4.9(0)^2 + 9(0) + 18$, or $h = 18$. Therefore, according to the equation, the height, in meters, from which the egg was thrown is $18$.$EXPL$ WHERE id = 'c19d1fb0' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that $p(n) = 7n^3$. Substituting $56$ for $p(n)$ in this equation yields $56 = 7n^3$. Dividing each side of this equation by $7$ yields $8 = n^3$. Taking the cube root of each side of this equation yields $2 = n$. Therefore, when $p(n)$ is equal to $56$, the value of $n$ is $2$.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '0aaef7aa' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. For an exponential function of the form $E(t) = a(b)^t$, where $a$ and $b$ are constants, the initial value of the function---that is, the value of the function when $t = 0$---is $a$ and the value of the function increases by a factor of $b$ each time $t$ increases by $1$. Since the function $E(t) = 5(1.8)^t$ gives the estimated number of employees at a restaurant and $t$ is the number of years since the restaurant opened, the best interpretation of the number $5$ in this context is the estimated number of employees when $t = 0$, or when the restaurant opened.

Choice B is incorrect and may result from conceptual errors.

Choice C is incorrect and may result from conceptual errors.

Choice D is incorrect and may result from conceptual errors.$EXPL$ WHERE id = 'b7cd6ca6' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that the function $f$ is defined by $f(x) = |x - 4x|$. It's also given that $f(5) - f(a) = -15$. Substituting $5$ for $x$ in the function $f(x) = |x - 4x|$ yields $f(5) = |5 - 4(5)|$ and substituting $a$ for $x$ in the function $f(x) = |x - 4x|$ yields $f(a) = |a - 4a|$. Therefore, $f(5) = 15$ and $f(a) = |-3a|$. Substituting $15$ for $f(5)$ and $|-3a|$ for $f(a)$ in the equation $f(5) - f(a) = -15$ yields $15 - |-3a| = -15$. Subtracting $15$ from both sides of this equation yields $-|-3a| = -30$. Dividing both sides of this equation by $-1$ yields $|-3a| = 30$. By the definition of absolute value, if $|-3a| = 30$, then $-3a = 30$ or $-3a = -30$. Dividing both sides of each of these equations by $-3$ yields $a = -10$ or $a = 10$, respectively. Thus, of the given choices, a value of $a$ that satisfies $f(5) - f(a) = -15$ is $10$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '0af701e7' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The number that's $8$ more than $x$ can be represented by the expression $x + 8$. It's given that the product of $x$ and $x + 8$ is $180$, so it follows that $(x)(x + 8) = 180$, or $x^2 + 8x = 180$. Subtracting $180$ from each side of this equation yields $x^2 + 8x - 180 = 0$. Factoring the left-hand side of this equation yields $(x - 10)(x + 18) = 0$. Applying the zero product property to this equation yields two solutions: $x = 10$ and $x = -18$. Since $x$ is a positive number, the value of $x$ is $10$.

Choice A is incorrect. If $x = 5$, the product of $x$ and the number that's $8$ more than $x$ would be $(5)(13)$, or $65$, not $180$.

Choice C is incorrect. This is the value of the number that's $8$ more than $x$, not the value of $x$.

Choice D is incorrect. If $x = 36$, the product of $x$ and the number that's $8$ more than $x$ would be $(36)(44)$, or $1{,}584$, not $180$.$EXPL$ WHERE id = '4880eecb' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The graph of the function $f$ in the $xy$-plane has $x$-intercepts at the points $(x, y)$, where $y = f(x) = 0$. Substituting $0$ for $f(x)$ in the given equation yields $0 = (x + 4)(x - 1)(2x - 3)$. By the zero product property, if $0 = (x + 4)(x - 1)(2x - 3)$, then $x + 4 = 0$, $x - 1 = 0$, or $2x - 3 = 0$. Solving each of these linear equations for $x$, it follows that $x = -4$, $x = 1$, and $x = \frac{3}{2}$, respectively. This means that the graph of the function $f$ in the $xy$-plane has three $x$-intercepts: $(-4, 0)$, $(1, 0)$, and $\left(\frac{3}{2}, 0\right)$. Therefore, $\left(-\frac{2}{3}, 0\right)$ isn't an $x$-intercept of the graph of the function $f$.

Alternate approach: Substitution may be used. Since by definition an $x$-intercept of any graph is a point in the form $(k, 0)$ where $k$ is a constant, and since all points in the options are in this form, it need only be checked whether the points in the options lie on the graph of the function $f$. Substituting $-\frac{2}{3}$ for $x$ and $0$ for $f(x)$ in the given equation yields $0 = \left(-\frac{2}{3} + 4\right)\left(-\frac{2}{3} - 1\right)\left(2\left(-\frac{2}{3}\right) - 3\right)$, or $0 = \frac{650}{27}$. Therefore, the point $\left(-\frac{2}{3}, 0\right)$ doesn't lie on the graph of the function $f$ and can't be an $x$-intercept of the graph.

Choices A, C, and D are incorrect because each of these points is an $x$-intercept of the graph of the function $f$ in the $xy$-plane. By definition, an $x$-intercept is a point on the graph of the form $(k, 0)$, where $k$ is a constant. Substituting $-4$ for $x$ and $0$ for $f(x)$ in the given equation yields $0 = (-4 + 4)(-4 - 1)(2(-4) - 3)$, or $0 = 0$. Since this is a true statement, the point $(-4, 0)$ lies on the graph of the function $f$ and is an $x$-intercept of the graph. Performing similar substitution using the points $(1, 0)$ and $\left(\frac{3}{2}, 0\right)$ also yields the true statement $0 = 0$, illustrating that these points also lie on the graph of the function $f$ and are $x$-intercepts of the graph.$EXPL$ WHERE id = 'f5e8ccf1' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that the graph of the rational function $f$ is shown, where $y = f(x)$ and $x \geq 0$. The graph shown passes through the point $(3, 3)$. It follows that when the value of $x$ is $3$, the value of $f(x)$ is $3$. When the value of $f(x)$ is $3$, the value of $f(x) + 5$ is $3 + 5$, or $8$. Therefore, the graph of $y = f(x) + 5$ passes through the point $(3, 8)$. Of the given choices, choice D is the only graph that passes through the point $(3, 8)$ and is therefore the graph of $y = f(x) + 5$.

Choice A is incorrect. This is the graph of $y = f(x) - 5$, rather than $y = f(x) + 5$.

Choice B is incorrect. This is the graph of $y = \frac{f(x)}{5}$, rather than $y = f(x) + 5$.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'aa95fb33' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that the equation $h = -4.9t^2 + 7t + 9$ represents this situation, where $h$ is the height, in meters, of the object $t$ seconds after it is kicked. It follows that the height, in meters, from which the object was kicked is the value of $h$ when $t = 0$. Substituting $0$ for $t$ in the equation $h = -4.9t^2 + 7t + 9$ yields $h = -4.9(0)^2 + 7(0) + 9$, or $h = 9$. Therefore, the object was kicked from a height of $9$ meters.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '3918e8bc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Let $y$ represent the number of cells per milliliter $x$ hours after the initial observation. Since the number of cells per milliliter doubles every $3$ hours, the relationship between $x$ and $y$ can be represented by an exponential equation of the form $y = a(b)^{\frac{x}{k}}$, where $a$ is the number of cells per milliliter during the initial observation and the number of cells per milliliter increases by a factor of $b$ every $k$ hours. It's given that there were $300{,}000$ cells per milliliter during the initial observation. Therefore, $a = 300{,}000$. It's also given that the number of cells per milliliter doubles, or increases by a factor of $2$, every $3$ hours. Therefore, $b = 2$ and $k = 3$. Substituting $300{,}000$ for $a$, $2$ for $b$, and $3$ for $k$ in the equation $y = a(b)^{\frac{x}{k}}$ yields $y = 300{,}000(2)^{\frac{x}{3}}$. The number of cells per milliliter there will be $15$ hours after the initial observation is the value of $y$ in this equation when $x = 15$. Substituting $15$ for $x$ in the equation $y = 300{,}000(2)^{\frac{x}{3}}$ yields $y = 300{,}000(2)^{\frac{15}{3}}$, or $y = 300{,}000(2)^5$. This is equivalent to $y = 300{,}000(32)$, or $y = 9{,}600{,}000$. Therefore, $15$ hours after the initial observation, there will be $9{,}600{,}000$ cells per milliliter.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice B is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '7e5a3640' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. In the statement \"$m(330)$ is approximately equal to $362$,\" the input of the function, $330$, is the value of $t$, the elapsed time, in days, since the animal was born. The approximate value of the function, $362$, is the predicted body mass, in kilograms, of the animal after that time has elapsed. Therefore, the predicted body mass of the animal was approximately $362$ kg $330$ days after it was born.

Choice A is incorrect. This would be the best interpretation of the statement \"$m(362)$ is approximately equal to $330$.\"

Choice C is incorrect. The number $\frac{330}{7}$ is the number of weeks, not the number of days, after the animal was born.

Choice D is incorrect. This would be the best interpretation of the statement \"$m(362)$ is approximately equal to $\frac{330}{7}$.\"$EXPL$ WHERE id = '52e589f9' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that the expression $w(w + 9)$ represents the area, in square centimeters, of a rectangular cutting board, where $w$ is the width, in centimeters, of the cutting board. The area of a rectangle can be calculated by multiplying its length by its width. It follows that the length, in centimeters, of the cutting board is represented by the expression $(w + 9)$.

Choice A is incorrect. This expression represents the area, in square centimeters, of the cutting board, not its length, in centimeters.

Choice B is incorrect. This expression represents the width, in centimeters, of the cutting board, not its length.

Choice C is incorrect. This is the difference between the length, in centimeters, and the width, in centimeters, of the cutting board, not its length, in centimeters.$EXPL$ WHERE id = '4993b828' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that the graph of $y = g(x)$ is produced by translating the graph of $y = f(x)$ $3$ units down and $4$ units to the right in the $xy$-plane. Therefore, function $g$ can be defined by an equation in the form $g(x) = f(x - 4) - 3$. Function $f$ is defined by the equation $f(x) = \frac{a-19}{x} + 5$, where $a$ is a constant. Substituting $x - 4$ for $x$ in the equation $f(x) = \frac{a-19}{x} + 5$ yields $f(x - 4) = \frac{a-19}{x-4} + 5$. Substituting $\frac{a-19}{x-4} + 5$ for $f(x - 4)$ in the equation $g(x) = f(x - 4) - 3$ yields $g(x) = \frac{a-19}{x-4} + 5 - 3$, or $g(x) = \frac{a-19}{x-4} + 2$. Therefore, the equation that defines function $g$ is $g(x) = \frac{a-19}{x-4} + 2$.

Choice A is incorrect. This equation defines a function whose graph is produced by translating the graph of $y = f(x)$ $3$ units down and $4$ units to the left, not $3$ units down and $4$ units to the right.

Choice C is incorrect. This equation defines a function whose graph is produced by translating the graph of $y = f(x)$ $4$ units to the left, not $3$ units down and $4$ units to the right.

Choice D is incorrect. This equation defines a function whose graph is produced by translating the graph of $y = f(x)$ $4$ units to the right, not $3$ units down and $4$ units to the right.$EXPL$ WHERE id = '981aca65' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that a function $p$ estimates that there were $2{,}000$ animals in a population in $1998$ and that each year from $1998$ to $2010$, the number of animals in this population increased by $3\%$ of the number of animals in the population the previous year. It follows that this situation can be represented by the function $p(x) = a\left(1 + \frac{r}{100}\right)^x$, where $p(x)$ is the estimated number of animals in the population $x$ years after $1998$, $a$ is the estimated number of animals in the population in $1998$, and each year the estimated number of animals increased by $r\%$. Substituting $2{,}000$ for $a$ and $3$ for $r$ in this function yields $p(x) = 2{,}000\left(1 + \frac{3}{100}\right)^x$, or $p(x) = 2{,}000(1.03)^x$.

Choice A is incorrect. This function represents a population in which each year the number of animals increased by $200\%$, not $3\%$, of the number of animals in the population the previous year.

Choice B is incorrect. This function represents a population in which each year the number of animals increased by $97\%$, not $3\%$, of the number of animals in the population the previous year.

Choice D is incorrect. This function represents a population in which each year the number of animals decreased, rather than increased, by $3\%$ of the number of animals in the population the previous year.$EXPL$ WHERE id = '7a4475df' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. This exponential growth model can be written in the form $p(t) = A(1 + r)^t$, where $p(t)$ is the population $t$ years after 1788, $A$ is the initial population, and $r$ is the yearly growth rate, expressed as a decimal. Since there were 24 jackrabbits in Australia in 1788, $A = 24$. Since the number of jackrabbits increased by an average of 16.2% each year, $r = 0.162$. Therefore, the equation that best models this situation is $p(t) = 24(1.162)^t$.

Choices A, B, and D are incorrect and may result from misinterpreting the form of an exponential growth model.$EXPL$ WHERE id = '5c00c2c1' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Because the change in the number of students decreases by the same percentage each year, the relationship between the number of students and the number of years can be modeled with a decreasing exponential function in the form $f(x) = a(1 - r)^x$, where $f(x)$ is the number of students, $a$ is the number of students in 2015, $r$ is the rate of decrease each year, and $x$ is the number of years since 2015. It's given that 3,000 students were enrolled in 2015 and that the rate of decrease is predicted to be 2%, or 0.02. Substituting these values into the decreasing exponential function yields $f(x) = 3{,}000(1 - 0.02)^x$, which is equivalent to $f(x) = 3{,}000(0.98)^x$.

Choices A, B, and C are incorrect and may result from conceptual errors when translating the given information into a decreasing exponential function.$EXPL$ WHERE id = '281a4f3b' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that the graph shows the height above the water $y$, in meters, of a diver $x$ seconds after diving from a platform. The $x$-intercept of a graph is the point at which the graph intersects the $x$-axis, or when the value of $y$ is $0$. The graph shown intersects the $x$-axis between $x = 1$ and $x = 2$. In other words, the diver is $0$ meters above the water, or hits the water, between $1$ and $2$ seconds after diving from the platform. Of the given choices, only choice B includes an interpretation where the diver hits the water between $1$ and $2$ seconds. Therefore, the best interpretation of the $x$-intercept of the graph is the diver hits the water at $1.6$ seconds.

Choice A is incorrect and may result from conceptual errors.

Choice C is incorrect. This is the best interpretation of the maximum value, not the $x$-intercept, of the graph.

Choice D is incorrect and may result from conceptual errors.$EXPL$ WHERE id = '9ff88bb5' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $68$. It's given that the function $f$ is defined by $f(x) = 8x^3 + 4$. Substituting $2$ for $x$ in this equation yields $f(2) = 8(2)^3 + 4$, or $f(2) = 8(8) + 4$, which is equivalent to $f(2) = 68$. Therefore, the value of $f(2)$ is $68$.$EXPL$ WHERE id = 'dbe9b217' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that the relationship between $t$ and $d$ is exponential. The table shows that the value of $d$ increases as the value of $t$ increases. Therefore, the relationship between $t$ and $d$ can be represented by an increasing exponential equation of the form $d = a(1 + b)^t$, where $a$ and $b$ are positive constants. The table shows that when $t = 0$, $d = 670$. Substituting $0$ for $t$ and $670$ for $d$ in the equation $d = a(1 + b)^t$ yields $670 = a(1 + b)^0$, which is equivalent to $670 = a(1)$, or $670 = a$. Substituting $670$ for $a$ in the equation $d = a(1 + b)^t$ yields $d = 670(1 + b)^t$. The table also shows that when $t = 1$, $d = 674.02$. Substituting $1$ for $t$ and $674.02$ for $d$ in the equation $d = 670(1 + b)^t$ yields $674.02 = 670(1 + b)^1$, or $674.02 = 670(1 + b)$. Dividing both sides of this equation by $670$ yields $1.006 = 1 + b$. Subtracting $1$ from both sides of this equation yields $b = 0.006$. Substituting $0.006$ for $b$ in the equation $d = 670(1 + b)^t$ yields $d = 670(1 + 0.006)^t$. Therefore, of the choices, choice B best represents the relationship between $t$ and $d$.

Choice A is incorrect and may result from conceptual or calculation errors.

Choice C is incorrect and may result from conceptual or calculation errors.

Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'dd8ac009' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $410$. It's given that $t$ minutes after an initial observation, the number of bacteria in a population is $60{,}000(2)^{\frac{t}{410}}$. This expression consists of the initial number of bacteria, $60{,}000$, multiplied by the expression $2^{\frac{t}{410}}$. The time it takes for the number of bacteria to double is the increase in the value of $t$ that causes the expression $2^{\frac{t}{410}}$ to double. Since the base of the expression $2^{\frac{t}{410}}$ is $2$, the expression $2^{\frac{t}{410}}$ will double when the exponent increases by $1$. Since the exponent of the expression $2^{\frac{t}{410}}$ is $\frac{t}{410}$, the exponent will increase by $1$ when $t$ increases by $410$. Therefore the time, in minutes, it takes for the number of bacteria in the population to double is $410$.$EXPL$ WHERE id = '90bcaa61' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The function $f$ is quadratic, so it will have either a maximum or a minimum at the vertex of the graph. Since the coefficient of the quadratic term ($-0.28$) is negative, the vertex will be at a maximum. The equation $f(\theta) = -0.28(\theta - 27)^2 + 880$ is given in vertex form, so the vertex is at $\theta = 27$. Therefore, an angle of $27$ degrees gives the greatest airflow.

Choices A and B are incorrect and may be the result of misidentifying which value in a quadratic equation in vertex form represents the vertex. Choice D is incorrect. This choice identifies the maximum value of $f(\theta)$ rather than the value of $\theta$ for which $f(\theta)$ is maximized.$EXPL$ WHERE id = '6676f055' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The value $1.4$ is the value of $x$, which represents the number of seconds after the object was thrown straight up in the air. When the function $h$ is evaluated for $x = 1.4$, the function has a value of $1.64$, which is the height, in feet, of the object.

Choices B and C are incorrect and may result from misidentifying seconds as feet and feet as seconds. Additionally, choice C may result from incorrectly including the initial height of the object as the input $x$. Choice D is incorrect and may result from misidentifying height as speed.$EXPL$ WHERE id = 'd71f6dbf' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that an object's kinetic energy, in joules, is equal to the product of one-half the object's mass, in kilograms, and the square of the object's speed, in meters per second. This relationship can be represented by the equation $K = \frac{1}{2}mv^2$, where $K$ is the kinetic energy, $m$ is the mass, and $v$ is the speed. Substituting a mass of 4 kilograms for $m$ and a kinetic energy of 18 joules for $K$ results in the equation $18 = \left(\frac{1}{2}\right)(4)v^2$, or $18 = 2v^2$. Dividing both sides of this equation by 2 yields $9 = v^2$. Taking the square root of both sides yields $v = -3$ and $v = 3$. Since speed can't be expressed as a negative number, the speed of the object is 3 meters per second.

Choice B is incorrect and may result from computation errors. Choice C is incorrect. This is the value of $v^2$ rather than $v$. Choice D is incorrect. This is the value of $4v^2$ rather than $v$.$EXPL$ WHERE id = 'f44a29a8' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The equation of a quadratic function can be written in the form $f(x) = a(x - h)^2 + k$, where $a$, $h$, and $k$ are constants. It's given in the table that when $x = -1$, the corresponding value of $f(x)$ is $10$. Substituting $-1$ for $x$ and $10$ for $f(x)$ in the equation $f(x) = a(x - h)^2 + k$ gives $10 = a(-1 - h)^2 + k$, which is equivalent to $10 = a(1 + 2h + h^2) + k$, or $10 = a + 2ah + ah^2 + k$. It's given in the table that when $x = 0$, the corresponding value of $f(x)$ is $14$. Substituting $0$ for $x$ and $14$ for $f(x)$ in the equation $f(x) = a(x - h)^2 + k$ gives $14 = a(0 - h)^2 + k$, or $14 = ah^2 + k$. It's given in the table that when $x = 1$, the corresponding value of $f(x)$ is $20$. Substituting $1$ for $x$ and $20$ for $f(x)$ in the equation $f(x) = a(x - h)^2 + k$ gives $20 = a(1 - h)^2 + k$, which is equivalent to $20 = a(1 - 2h + h^2) + k$, or $20 = a - 2ah + ah^2 + k$. Adding $20 = a - 2ah + ah^2 + k$ to the equation $10 = a + 2ah + ah^2 + k$ gives $30 = 2a + 2ah^2 + 2k$. Dividing both sides of this equation by $2$ gives $15 = a + ah^2 + k$. Since $14 = ah^2 + k$, substituting $14$ for $ah^2 + k$ into the equation $15 = a + ah^2 + k$ gives $15 = a + 14$. Subtracting $14$ from both sides of this equation gives $a = 1$. Substituting $1$ for $a$ in the equations $14 = ah^2 + k$ and $20 = ah^2 - 2ah + a + k$ gives $14 = h^2 + k$ and $20 = 1 - 2h + h^2 + k$, respectively. Since $14 = h^2 + k$, substituting $14$ for $h^2 + k$ in the equation $20 = 1 - 2h + h^2 + k$ gives $20 = 1 - 2h + 14$, or $20 = 15 - 2h$. Subtracting $15$ from both sides of this equation gives $5 = -2h$. Dividing both sides of this equation by $-2$ gives $-\frac{5}{2} = h$. Substituting $-\frac{5}{2}$ for $h$ into the equation $14 = h^2 + k$ gives $14 = \left(-\frac{5}{2}\right)^2 + k$, or $14 = \frac{25}{4} + k$. Subtracting $\frac{25}{4}$ from both sides of this equation gives $\frac{31}{4} = k$. Substituting $1$ for $a$, $-\frac{5}{2}$ for $h$, and $\frac{31}{4}$ for $k$ in the equation $f(x) = a(x - h)^2 + k$ gives $f(x) = \left(x + \frac{5}{2}\right)^2 + \frac{31}{4}$, which is equivalent to $f(x) = x^2 + 5x + \frac{25}{4} + \frac{31}{4}$, or $f(x) = x^2 + 5x + 14$. Therefore, $f(x) = x^2 + 5x + 14$ defines $f$.

Choice A is incorrect. If $f(x) = 3x^2 + 3x + 14$, then when $x = -1$, the corresponding value of $f(x)$ is $14$, not $10$.

Choice B is incorrect. If $f(x) = 5x^2 + x + 14$, then when $x = -1$, the corresponding value of $f(x)$ is $18$, not $10$.

Choice C is incorrect. If $f(x) = 9x^2 - x + 14$, then when $x = -1$, the corresponding value of $f(x)$ is $24$, not $10$, and when $x = 1$, the corresponding value of $f(x)$ is $22$, not $20$.$EXPL$ WHERE id = '44076c7d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The function $f$ gives the area of the rectangle, in $\text{ft}^2$, if its width is $w$ ft. Since the value of $f(14)$ is the value of $f(w)$ if $w = 14$, it follows that $f(14) = 1{,}176$ means that $f(w)$ is $1{,}176$ if $w = 14$. In the given context, this means that if the width of the rectangle is $14$ ft, then the area of the rectangle is $1{,}176\ \text{ft}^2$.
Choice B is incorrect and may result from conceptual errors.
Choice C is incorrect and may result from conceptual errors.
Choice D is incorrect and may result from interpreting $f(w)$ as the width, in ft, of the rectangle if its area is $w\ \text{ft}^2$, rather than as the area, in $\text{ft}^2$, of the rectangle if its width is $w$ ft.$EXPL$ WHERE id = '67f4b449' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The area, $A$, of a triangle is given by the formula $A = \frac{1}{2}bh$, where $b$ represents the length of the base of the triangle and $h$ represents its height. It's given that the area of a triangle is $270$ square centimeters and that the length of the base of this triangle is $12$ centimeters greater than the height of the triangle. Let $x$ represent the height, in centimeters, of the triangle. It follows that the length of the base of the triangle can be expressed as $x + 12$. Substituting $270$ for $A$, $x$ for $h$, and $x + 12$ for $b$ in the formula $A = \frac{1}{2}bh$ yields $270 = \frac{1}{2}(x + 12)(x)$, or $270 = \frac{1}{2}x(x + 12)$. Multiplying both sides of this equation by $2$ yields $540 = x(x + 12)$. Applying the distributive property on the right-hand side of this equation yields $540 = x^2 + 12x$. Subtracting $540$ from both sides of this equation yields $0 = x^2 + 12x - 540$. In factored form, this equation is equivalent to $(x + 30)(x - 18) = 0$. Applying the zero product property, it follows that $x + 30 = 0$ or $x - 18 = 0$. Subtracting $30$ from both sides of the equation $x + 30 = 0$ yields $x = -30$. Adding $18$ to both sides of the equation $x - 18 = 0$ yields $x = 18$. Since $x$ represents the height of the triangle, it must be positive. Therefore, the height, in centimeters, of the triangle is $18$.
Choice A is incorrect and may result from conceptual or calculation errors.
Choice C is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'f880f910' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The y-intercept of the graph of an equation is the point $(0, b)$, where $b$ is the value of $y$ when $x = 0$. For the given equation, $y = 4$ when $x = 0$. It follows that the y-intercept of the graph of the given equation is $(0, 4)$. Additionally, for the given equation, the value of $y$ doubles for each increase of $1$ in the value of $x$. Therefore, the graph contains the points $(1, 8)$, $(2, 16)$, $(3, 32)$, and $(4, 64)$. Only the graph shown in choice D passes through these points.
Choices A and B are incorrect because these are graphs of decreasing, not increasing, exponential functions. Choice C is incorrect because the value of $y$ increases by a growth factor greater than $2$ for each increase of $1$ in the value of $x$.$EXPL$ WHERE id = 'd675744f' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Substituting $-1$ for $x$ in the given function $f$ gives $f(-1) = (-1)^3 + 3(-1)^2 - 6(-1) - 1$, which simplifies to $f(-1) = -1 + 3(1) - 6(-1) - 1$. This further simplifies to $f(-1) = -1 + 3 + 6 - 1$, or $f(-1) = 7$.
Choice A is incorrect and may result from correctly substituting $-1$ for $x$ in the function but incorrectly simplifying the resulting expression to $f(-1) = -1 - 3 - 6 - 1$, or $-11$. Choice B is incorrect and may result from arithmetic errors. Choice D is incorrect and may result from correctly substituting $-1$ for $x$ in the function but incorrectly simplifying the expression to $f(-1) = 1 + 3 + 6 + 1$, or $11$.$EXPL$ WHERE id = '78d5f91a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that on April $1$, there were $233$ views of the advertisement. It's also given that every $2$ days after April $1$, the number of views of the advertisement had increased by $70\%$ of the number of views $2$ days earlier. This situation can be represented by an exponential function of the form $f(x) = a\left(1 + \frac{r}{100}\right)^{\frac{x}{c}}$, where $a$ is the number of views on April $1$ and every $c$ days after April $1$, the number of views had increased by $r\%$ of the number of views $c$ days earlier. It follows that $a = 233$, $r = 70$, and $c = 2$. Substituting $233$ for $a$, $70$ for $r$, and $2$ for $c$ in the equation $f(x) = a\left(1 + \frac{r}{100}\right)^{\frac{x}{c}}$ yields $f(x) = 233\left(1 + \frac{70}{100}\right)^{\frac{x}{2}}$, or $f(x) = 233(1.70)^{\frac{x}{2}}$.
Choice A is incorrect. This function gives the predicted number of views for an advertisement for which every $2$ days, the number of views was $70\%$, rather than increased by $70\%$, of the number of views $2$ days earlier.
Choice B is incorrect. This function gives the predicted number of views for an advertisement for which every $\frac{1}{2}$ days, the number of views was $70\%$ of the number of views $\frac{1}{2}$ days earlier, rather than an advertisement for which every $2$ days, the number of views had increased by $70\%$ of the number of views $2$ days earlier.
Choice D is incorrect. This function gives the predicted number of views for an advertisement for which every $\frac{1}{2}$ days, rather than every $2$ days, the number of views had increased by $70\%$ of the number of views $\frac{1}{2}$ days earlier, rather than $2$ days earlier.$EXPL$ WHERE id = '68607eca' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. In the given equation, $x$ represents the number of days after a new product launched, where $0 \le x \le 20$, and $y$ represents the estimated stock price, in dollars, for a certain company. Therefore, the best interpretation of $(x, y) = (1, 83)$ in this context is that $1$ day after the new product launched, the company's estimated stock price is \$83.
Choice A is incorrect and may result from conceptual errors.
Choice B is incorrect and may result from conceptual errors.
Choice D is incorrect and may result from conceptual errors.$EXPL$ WHERE id = '735a0a00' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that the function $f$ models the intensity of an X-ray beam, in number of particles in the X-ray beam, $t$ millimeters below the surface of a sample of iron. When the X-ray beam is at the surface of the sample of iron, it is $0$ millimeters below the surface, so the value of $t$ is $0$. Substituting $0$ for $t$ in the function $f(t) = 500(0.5)^{\frac{t}{12}}$ yields $f(0) = 500(0.5)^{\frac{0}{12}}$. Since any positive number raised to the power of $0$ is equal to $1$, it follows that $f(0) = 500(1)$, or $f(0) = 500$. Therefore, the estimated number of particles in the X-ray beam at the surface of the sample of iron is $500$.
Choice B is incorrect and may result from conceptual or calculation errors.
Choice C is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'dc77e0dc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. A y-intercept is the point in the xy-plane where the graph of the function crosses the y-axis, which is where $x = 0$. It's given that the y-coordinate of the y-intercept of the graph of function $f$ is $c$. It follows that the coordinate pair representing the y-intercept must be $(0, c)$. Therefore, $c$ must equal $f(0)$.
Choices B, C, and D are incorrect because $f(1)$, $f(2)$, and $f(3)$ would represent the y-value of the coordinate where $x = 1$, $x = 2$, and $x = 3$, respectively.$EXPL$ WHERE id = 'c4cd5bcc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Let $x$ be the first integer and let $y$ be the second integer. If the first integer is $11$ greater than twice the second integer, then $x = 2y + 11$. If the product of the two integers is $546$, then $xy = 546$. Substituting $2y + 11$ for $x$ in this equation results in $(2y + 11)y = 546$. Distributing the $y$ to both terms in the parentheses results in $2y^2 + 11y = 546$. Subtracting $546$ from both sides of this equation results in $2y^2 + 11y - 546 = 0$. The left-hand side of this equation can be factored by finding two values whose product is $2(-546)$, or $-1{,}092$, and whose sum is $11$. The two values whose product is $-1{,}092$ and whose sum is $11$ are $39$ and $-28$. Thus, the equation $2y^2 + 11y - 546 = 0$ can be rewritten as $2y^2 + 28y - 39y - 546 = 0$, which is equivalent to $2y(y - 14) + 39(y - 14) = 0$, or $(2y + 39)(y - 14) = 0$. By the zero product property, it follows that $2y + 39 = 0$ and $y - 14 = 0$. Subtracting $39$ from both sides of the equation $2y + 39 = 0$ yields $2y = -39$. Dividing both sides of this equation by $2$ yields $y = -\frac{39}{2}$. Since $y$ is a positive integer, the value of $y$ is not $-\frac{39}{2}$. Adding $14$ to both sides of the equation $y - 14 = 0$ yields $y = 14$. Substituting $14$ for $y$ in the equation $xy = 546$ yields $x(14) = 546$. Dividing both sides of this equation by $14$ results in $x = 39$. Therefore, the two integers are $14$ and $39$, so the smaller of the two integers is $14$.
Choice A is incorrect and may result from conceptual or calculation errors.
Choice C is incorrect. This is the larger of the two integers.
Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '203774bc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that $f(x) = (x + 6)(x + 5)(x - 4)$ and $y = f(x) - 3$. Substituting $(x + 6)(x + 5)(x - 4)$ for $f(x)$ in the equation $y = f(x) - 3$ yields $y = (x + 6)(x + 5)(x - 4) - 3$. Substituting $-6$ for $x$ in this equation yields $y = (-6 + 6)(-6 + 5)(-6 - 4) - 3$, or $y = -3$. Substituting $-5$ for $x$ in the equation $y = (x + 6)(x + 5)(x - 4) - 3$ yields $y = (-5 + 6)(-5 + 5)(-5 - 4) - 3$, or $y = -3$. Substituting $4$ for $x$ in the equation $y = (x + 6)(x + 5)(x - 4) - 3$ yields $y = (4 + 6)(4 + 5)(4 - 4) - 3$, or $y = -3$. Therefore, when $x = -6$ then $y = -3$, when $x = -5$ then $y = -3$, and when $x = 4$ then $y = -3$. Thus, the table of values in choice B represents $y = f(x) - 3$.
Choice A is incorrect. This table represents $y = x - 3$ rather than $y = f(x) - 3$.
Choice C is incorrect. This table represents $y = x + 3$ rather than $y = f(x) - 3$.
Choice D is incorrect. This table represents $y = f(x) + 3$ rather than $y = f(x) - 3$.$EXPL$ WHERE id = '6ecdbcb4' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The y-intercept of the graph is the point at which the graph crosses the y-axis, or the point for which the value of $x$ is $0$. Therefore, the y-intercept of the given graph is the point $(0, 9)$. It's given that $x$ represents the number of years since the end of $1992$. Therefore, $x = 0$ represents $0$ years since the end of $1992$, which is the same as the end of $1992$. It's also given that $y$ represents the estimated number of catalogs, in thousands, that the company sent to its customers at the end of the year. Therefore, $y = 9$ represents $9{,}000$ catalogs. It follows that the y-intercept $(0, 9)$ means that the estimated number of catalogs the company sent to its customers at the end of $1992$ was $9{,}000$.
Choice A is incorrect and may result from conceptual or calculation errors.
Choice B is incorrect and may result from conceptual or calculation errors.
Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'db888cd6' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that the variable $y$ represents the height, in meters, of the object above the ground. The graph shows that the height of the object was increasing from $x = 0$ to $x = 2$, and decreasing from $x = 2$ to $x = 4$. Therefore, the height of the object was increasing for the entire interval of time from $x = 0$ to $x = 2$.
Choice B is incorrect. The height of the object wasn't increasing for this entire interval of time, as it was decreasing from $x = 2$ to $x = 4$.
Choice C is incorrect. The height of the object was decreasing, not increasing, for this entire interval of time.
Choice D is incorrect. The height of the object was decreasing, not increasing, for this entire interval of time.$EXPL$ WHERE id = '197bed38' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. A model for a quantity $C$ that decreases by a certain percentage per time period $t$ is an exponential equation in the form $C = I\left(1 - \frac{r}{100}\right)^t$, where $I$ is the initial value at time $t = 0$ for $r\%$ annual decline. It's given that $C$ is the number of millions of CDs sold in the United States and that $t$ is the number of years after 2005. It's also given that 600 million CDs were sold at time $t = 0$, so $I = 600$. This number declines by 15% per year, so $r = 15$. Substituting these values into the equation produces $C = 600\left(1 - \frac{15}{100}\right)^t$, or $C = 600(0.85)^t$.
Choice A is incorrect and may result from errors made when representing the percent decline. Choices C and D are incorrect. These equations model exponential increases in CD sales, not exponential decreases.$EXPL$ WHERE id = 'a31417d1' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that the function $h$ estimates that the object is $3{,}364$ feet above the ground when it's dropped at $t = 0$. Substituting $3{,}364$ for $h(t)$ and $0$ for $t$ in the function $h$ yields $3{,}364 = -16(0)^2 + b$, or $3{,}364 = b$. Substituting $3{,}364$ for $b$ in the function $h$ yields $h(t) = -16t^2 + 3{,}364$. When the object hits the ground, its height will be $0$ feet above the ground. Substituting $0$ for $h(t)$ in $h(t) = -16t^2 + 3{,}364$ yields $0 = -16t^2 + 3{,}364$. Adding $16t^2$ to each side of this equation yields $16t^2 = 3{,}364$. Dividing each side of this equation by $16$ yields $t^2 = 210.25$. Since the object will hit the ground at a positive number of seconds after it's dropped, the value of $t$ can be found by taking the positive square root of each side of this equation, which yields $t = 14.50$. It follows that the function estimates the object will hit the ground approximately $14.50$ seconds after being dropped.
Choice A is incorrect. The function estimates that $7.25$ seconds after being dropped, the object's height will be $-16(7.25)^2 + 3{,}364$ feet, or $2{,}523$ feet, above the ground.
Choice C is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'e1f9000d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that the function $f(x) = 65(1.03)^x$ gives the predicted value, in dollars, of a certain rare coin $x$ years after Immanuel purchased it. It follows that $f(x)$ represents the predicted value, in dollars, of the coin $x$ years after Immanuel purchased it. Since the value of $f(8)$ is the value of $f(x)$ when $x = 8$, it follows that "$f(8)$ is approximately equal to $82$" means that $f(x)$ is approximately equal to $82$ when $x = 8$. Therefore, the best interpretation of the statement "$f(8)$ is approximately equal to $82$" in this context is $8$ years after Immanuel purchased the rare coin, its predicted value is approximately $82$ dollars.
Choice A is incorrect and may result from conceptual errors.
Choice B is incorrect and may result from conceptual errors.
Choice C is incorrect and may result from conceptual errors.$EXPL$ WHERE id = 'be0c419e' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that function $f$ is defined by the equation $f(x) = 4x^{-1}$. The value of $f(21)$ is the value of $f(x)$ when $x = 21$. Substituting $21$ for $x$ in the given equation yields $f(21) = 4(21)^{-1}$, which is equivalent to $f(21) = 4\left(\frac{1}{21}\right)$, or $f(21) = \frac{4}{21}$.
Choice A is incorrect. This is the value of $f(21)$ when $f(x) = -4x$, rather than $f(x) = 4x^{-1}$.
Choice B is incorrect. This is the value of $f(21)$ when $f(x) = (4x)^{-1}$, rather than $f(x) = 4x^{-1}$.
Choice D is incorrect. This is the value of $f(21)$ when $f(x) = (4^{-1})x$, rather than $f(x) = 4x^{-1}$.$EXPL$ WHERE id = 'c4259674' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is either $-6$ or $4$. The x-intercepts of a graph in the xy-plane are the points where $y = 0$. Thus, for an x-intercept of the graph of $y = f(x)$, $0 = f(x)$. Substituting $0$ for $f(x)$ in the equation $f(x) = (x + 6)(x - 4)$ yields $0 = (x + 6)(x - 4)$. By the zero product property, $x + 6 = 0$ and $x - 4 = 0$. Subtracting $6$ from both sides of the equation $x + 6 = 0$ yields $x = -6$. Adding $4$ to both sides of the equation $x - 4 = 0$ yields $x = 4$. Therefore, the x-coordinates of the x-intercepts of the graph of $y = f(x)$ are $-6$ and $4$. Note that -6 and 4 are examples of ways to enter a correct answer.$EXPL$ WHERE id = '50e40f08' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Substituting $-1$ for $x$ in the given function yields $q(-1) = 32(2)^{-1}$, which is equivalent to $q(-1) = 32\left(\frac{1}{2}\right)$, or $q(-1) = 16$. Therefore, when $x = -1$, the corresponding value of $q(x)$ for function $q$ is $16$. Substituting $0$ for $x$ in the given function yields $q(0) = 32(2)^0$, which is equivalent to $q(0) = 32(1)$, or $q(0) = 32$. Therefore, when $x = 0$, the corresponding value of $q(x)$ for function $q$ is $32$. Substituting $1$ for $x$ in the given function yields $q(1) = 32(2)^1$, which is equivalent to $q(1) = 32(2)$, or $q(1) = 64$. Therefore, when $x = 1$, the corresponding value of $q(x)$ for function $q$ is $64$. Of the choices given, only the table in choice D gives these three values of $x$ and their corresponding values of $q(x)$ for function $q$.
Choice A is incorrect. This table gives three values of $x$ and their corresponding values of $q(x)$ for the function $q(x) = 32(2x)$.
Choice B is incorrect. This table gives three values of $x$ and their corresponding values of $q(x)$ for the function $q(x) = 2(32)^x$.
Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'f28944ff' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. In the given function, $s(t)$ represents the approximate mass, in grams, of the sample that remains $t$ years after the sample starts to decay. It follows that the best interpretation of $s(87) = 23$ is that approximately $23$ grams of the sample remains $87$ years after the sample starts to decay.
Choice B is incorrect. The mass of the sample has decreased by approximately $184 - 23$, or $161$, grams, not $23$ grams, $87$ years after the sample starts to decay.
Choice C is incorrect. The mass of the sample has decreased by approximately $78$ grams, not $87$ grams, $23$ years after the sample starts to decay.
Choice D is incorrect. This would be the best interpretation of $s(23) = 87$, not $s(87) = 23$.$EXPL$ WHERE id = '15c364bf' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. For a quadratic function defined by an equation of the form $g(x) = a(x - h)^2 + k$, where $a$, $h$, and $k$ are constants and $a > 0$, the minimum value of the function is $k$. In the given function, $a = 1$, $h = 0$, and $k = 55$. Therefore, the minimum value of the given function is $55$.
Choice A is incorrect. This is the value of $x$ for which the given function reaches its minimum value, not the minimum value of the function.
Choice C is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '341ba5db' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $17$. It's given that the graph of $y = f(x)$ in the $xy$-plane passes through the point $(0, b)$, where $b$ is a constant. It follows that $f(0)$ equals $b$. Substituting $0$ for $x$ in the given function yields $f(0) = 0^5 + 9(0) + 17$, or $f(0) = 17$. Therefore, the value of $b$ is $17$.$EXPL$ WHERE id = 'dd3b1e1a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that the formula $P = C(2)^{rt}$ gives the number of bacteria in a growth medium, where $r$ and $C$ are constants and $P$ is the number of bacteria $t$ hours after the initial measurement. It's also given that a scientist initially measures $12{,}000$ bacteria in the growth medium. Since the initial measurement is $0$ hours after the initial measurement, it follows that when $t = 0$, $P = 12{,}000$. Substituting $0$ for $t$ and $12{,}000$ for $P$ in the given equation yields $12{,}000 = C(2)^{r(0)}$, or $12{,}000 = C(2)^0$, which is equivalent to $12{,}000 = C$. It's given that $4$ hours later, the scientist measures $24{,}000$ bacteria, or when $t = 4$, $P = 24{,}000$. Substituting $4$ for $t$, $24{,}000$ for $P$, and $12{,}000$ for $C$ in the given equation yields $24{,}000 = 12{,}000(2)^{4r}$. Dividing each side of this equation by $12{,}000$ yields $2 = 2^{4r}$, or $2^1 = 2^{4r}$, which is equivalent to $1 = 4r$. Dividing both sides of this equation by $4$ yields $\frac{1}{4} = r$. Therefore, the value of $r$ is $\frac{1}{4}$.
Choice A is incorrect. This is the value of the reciprocal of $C$.
Choice C is incorrect. This is the value of the reciprocal of $r$.
Choice D is incorrect. This is the value of $C$.$EXPL$ WHERE id = '752055d1' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The area of a rectangle is equal to its length multiplied by its width. Multiplying the given length, $x$ units, by the given width, $(x - 15)$ units, yields $x(x - 15)$ square units. If the rectangle has an area of $76$ square units, it follows that $x(x - 15) = 76$, or $x^2 - 15x = 76$. Subtracting $76$ from both sides of this equation yields $x^2 - 15x - 76 = 0$. Factoring the left-hand side of this equation yields $(x - 19)(x + 4) = 0$. Applying the zero product property to this equation yields two solutions: $x = 19$ and $x = -4$. Since $x$ is the rectangle's length, in units, which must be positive, the value of $x$ is $19$.
Choice A is incorrect. This is the width, in units, of the rectangle, not the value of $x$.
Choice C is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect. This is the area, in square units, of the rectangle, not the value of $x$.$EXPL$ WHERE id = 'd4950429' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that the graph models the number of active projects a company was working on $x$ months after the end of November $2012$. Therefore, the value of $x$ that corresponds to the end of November $2012$ is $0$. The point at which $x = 0$ is the y-intercept of the graph. It follows that the y-intercept of the graph shown is the point $(0, 5)$. Therefore, according to the model, the predicted number of active projects the company was working on at the end of November $2012$ is $5$.
Choice A is incorrect. This is the value of $x$ that corresponds to the end of November $2012$, not the predicted number of active projects the company was working on at the end of November $2012$.
Choice C is incorrect. This is the predicted number of active projects the company was working on $2$ months after the end of November $2012$.
Choice D is incorrect. This is the predicted number of active projects the company was working on $4$ months after the end of November $2012$.$EXPL$ WHERE id = '95d1c344' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. If a value of $x$ satisfies $f(x) = 0$, the graph of $y = f(x)$ will contain a point $(x, 0)$ and thus touch the x-axis. Since there are $3$ points at which this graph touches the x-axis, there are $3$ values of $x$ for which $f(x) = 0$.
Choice A is incorrect and may result from conceptual or calculation errors.
Choice B is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'cc6ccd71' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Each of the given choices is an equation of the form $y = -\frac{1}{10}x(x - a)^m(x + b)^n$, where $a$, $b$, $m$, and $n$ are positive constants. In the xy-plane, the graph of an equation of this form has x-intercepts at $x = 0$, $x = a$, and $x = -b$. The graph shown has x-intercepts at $x = 0$, $x = 4$, and $x = -5$. Therefore, $a = 4$ and $b = 5$. Of the given choices, only choices A and B have $a = 4$ and $b = 5$. For an equation in the form $y = -\frac{1}{10}x(x - a)^m(x + b)^n$, if all values of $x$ that are less than $-b$ or greater than $a$ correspond to negative y-values, then the sum of all the exponents of the factors on the right-hand side of the equation is even. In the graph shown, all values of $x$ less than $-5$ or greater than $4$ correspond to negative y-values. Therefore, the sum of all the exponents of the factors on the right-hand side of the equation $y = -\frac{1}{10}x(x - 4)^m(x + 5)^n$ must be even. For choice A, the sum of these exponents is $1 + 1 + 1$, or $3$, which is odd. For choice B, the sum of these exponents is $1 + 1 + 2$, or $4$, which is even. Therefore, $y = -\frac{1}{10}x(x - 4)(x + 5)^2$ could be the equation of the graph shown.
Choice A is incorrect. For the graph of this equation, all values of $x$ less than $-5$ correspond to positive, not negative, y-values.
Choice C is incorrect. The graph of this equation has x-intercepts at $x = -4$, $x = 0$, and $x = 5$, rather than x-intercepts at $x = -5$, $x = 0$, and $x = 4$.
Choice D is incorrect. The graph of this equation has x-intercepts at $x = -4$, $x = 0$, and $x = 5$, rather than x-intercepts at $x = -5$, $x = 0$, and $x = 4$.$EXPL$ WHERE id = '252a3b3a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Since $t$ represents the number of years after 2010, the estimated data traffic, in terabytes, in 2010 can be calculated using the given equation when $t = 0$. Substituting $0$ for $t$ in the given equation yields $D = 5{,}640(1.9)^0$, or $5{,}640(1) = 5{,}640$. Thus, $5{,}640$ represents the estimated data traffic, in terabytes, in 2010.
Choice A is incorrect. Since the equation is exponential, the amount of increase of data traffic each year isn't constant. Choice B is incorrect. According to the equation, the percent increase in data traffic each year is 90%. Choice C is incorrect. The estimated data traffic, in terabytes, for the year that is $t$ years after 2010 is represented by $D$, not the number $5{,}640$.$EXPL$ WHERE id = '926c246b' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. Substituting $0$ for $x$ in the given equation yields $f(0) = 3{,}000(0.75)^0$, which is equivalent to $f(0) = 3{,}000(1)$, or $f(0) = 3{,}000$. It's given that the function estimates the species' population $x$ years after $2008$, so it follows that the estimated population of the species is $3{,}000$ in $2008$. Therefore, the best interpretation of $3{,}000$ in this context is the estimated initial population for this species and area in $2008$.
Choice A is incorrect and may result from conceptual errors.
Choice B is incorrect. The estimated percent decrease in the population for this species and area each year after $2008$ is $25\%$, not $3{,}000$.
Choice C is incorrect. The estimated population for this species and area $8$ years after $2008$ is $3{,}000(0.75)^8$, or approximately $300$, not $3{,}000$.$EXPL$ WHERE id = '4618501a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. A model for a quantity $S$ that increases by a certain percentage per time period $n$ is an exponential function in the form $S(n) = I\left(1 + \frac{r}{100}\right)^n$, where $I$ is the initial value at time $n = 0$ for $r\%$ annual increase. It's given that the annual increase in an employee's salary is 4%, so $r = 4$. The initial value can be found by substituting $0$ for $n$ in the given function, which yields $S(0) = 38{,}000$. Therefore, $I = 38{,}000$. Substituting these values for $r$ and $I$ into the form of the exponential function $S(n) = I\left(1 + \frac{r}{100}\right)^n$ yields $S(n) = 38{,}000\left(1 + \frac{4}{100}\right)^n$, or $S(n) = 38{,}000(1.04)^n$. Therefore, the value of $a$ in the given function is $1.04$.
Choices A, B, and D are incorrect and may result from incorrectly representing the annual increase in the exponential function.$EXPL$ WHERE id = 'e53add44' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Each of the given choices is an equation of the form $f(x) = a(b)^{x - k}$, where $a$, $b$, and $k$ are constants. For an equation of this form, the coefficient, $a$, is equal to the value of the function when the exponent is equal to $0$, or when $x = k$. It follows that in the equation $f(x) = 33(1.5)^x$, the coefficient, $33$, is equal to the value of $f(0)$. Substituting $0$ for $x$ in this equation yields $f(0) = 33(1.5)^0$, which is equivalent to $f(0) = 33(1)$, or $f(0) = 33$. Thus, the value of $c$ is $33$ and the equation $f(x) = 33(1.5)^x$ shows the value of $c$ as the coefficient.
Choice A is incorrect. This equation shows the value of $f(-1)$, not $f(0)$, as the coefficient.
Choice C is incorrect. This equation shows the value of $f(1)$, not $f(0)$, as the coefficient.
Choice D is incorrect. This equation shows the value of $f(2)$, not $f(0)$, as the coefficient.$EXPL$ WHERE id = '768b60d2' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that the volleyball court is rectangular and has an area of 162 square meters. The formula for the area of a rectangle is $A = \ell \cdot w$, where $A$ is the area, $\ell$ is the length, and $w$ is the width of the rectangle. It's also given that the length of the volleyball court is twice the width, thus $\ell = 2w$. Substituting the given value into the formula for the area of a rectangle and using the relationship between length and width for this rectangle yields $162 = (2w)(w)$. This equation can be rewritten as $162 = 2w^2$. Dividing both sides of this equation by 2 yields $81 = w^2$. Taking the square root of both sides of this equation yields $\pm 9 = w$. Since the width of a rectangle is a positive number, the width of the volleyball court is 9 meters.
Choice B is incorrect because this is the length of the rectangle. Choice C is incorrect because this is the result of using 162 as the perimeter rather than the area. Choice D is incorrect because this is the result of calculating $w$ in the equation $162 = 2w + w$ instead of $162 = (2w)(w)$.$EXPL$ WHERE id = 'f89af023' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that in January $2018$, there were $1{,}300$ customers subscribed to a company's newsletter and for the next $24$ months after January $2018$, the total number of customers subscribed to the newsletter each month was $7\%$ greater than the total number subscribed the previous month. It follows that this situation can be represented by the equation $c = a\left(1 + \frac{r}{100}\right)^m$, where $c$ is the total number of customers subscribed to the company's newsletter $m$ months after January $2018$, $a$ is the number of customers subscribed to the newsletter in January $2018$, and the total number of customers subscribed to the newsletter each month was $r\%$ greater than the total number subscribed the previous month. Substituting $1{,}300$ for $a$ and $7$ for $r$ in this equation yields $c = 1{,}300\left(1 + \frac{7}{100}\right)^m$, or $c = 1{,}300(1.07)^m$.
Choice A is incorrect. This equation represents a situation where the total number of customers subscribed each month was $93\%$ less, not $7\%$ greater, than the total number subscribed the previous month.
Choice C is incorrect. This equation represents a situation where the total number of customers subscribed each month was $70\%$, not $7\%$, greater than the total number subscribed the previous month.
Choice D is incorrect. This equation represents a situation where the total number of customers subscribed each month was $600\%$, not $7\%$, greater than the total number subscribed the previous month.$EXPL$ WHERE id = '02add2d2' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that $t$ minutes after an initial observation, the number of bacteria in a population is $40{,}000(2)^{\frac{t}{790}}$. This expression consists of the initial number of bacteria, $40{,}000$, multiplied by the expression $2^{\frac{t}{790}}$. The time, in minutes, it takes for the number of bacteria to double is the increase in the value of $t$ that causes the expression $2^{\frac{t}{790}}$ to double. Since the base is $2$, the expression $2^{\frac{t}{790}}$ will double when the exponent increases by $1$. Since the exponent of this expression is $\frac{t}{790}$, the exponent will increase by $1$ when $t$ increases by $790$. Therefore, the time, in minutes, it takes for the number of bacteria in the population to double is $790$.
Choice A is incorrect. This is the base of the exponent, not the time it takes for the number of bacteria in the population to double.
Choice C is incorrect. This is the number of minutes it takes for the population to double twice.
Choice D is incorrect. This is the number of bacteria that are initially observed, not the time it takes for the number of bacteria in the population to double.$EXPL$ WHERE id = 'ae05d37b' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. For an exponential function in the form $f(x) = a(b)^x$, where $a$ and $b$ are positive constants and $b < 1$, the initial value of $f(x)$, or the value of $f(x)$ when $x = 0$, is $a$ and the value of $f(x)$ decreases by $100(1 - b)\%$ each time $x$ increases by $1$. Therefore, the initial value of the function $f(x) = 4{,}000(0.75)^x$, or the value of $f(x)$ when $x = 0$, is $4{,}000$. Therefore, the best interpretation of $4{,}000$ in this context is the estimated initial beetle population for this species and area in $2012$.
Choice B is incorrect. The estimated beetle population for this species and area $7$ years after $2012$ is $4{,}000(0.75)^7$, or approximately $534$, not $4{,}000$.
Choice C is incorrect. The estimated percent decrease in the beetle population for this species and area each year after $2012$ is $100(1 - 0.75)$, or $25$, not $4{,}000$.
Choice D is incorrect. The estimated percent decrease in the beetle population for this species and area every $7$ years after $2012$ is $100(1 - 0.75^7)$, or approximately $87$, not $4{,}000$.$EXPL$ WHERE id = '1d3c5c95' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The table shows an increasing exponential relationship between the number of years, $x$, since Hana started training in pole vault and the estimated height $h(x)$, in meters, of her best pole vault for that year. The relationship can be written as $h(x) = Ca^x$, where $C$ and $a$ are positive constants. It's given that when $x = 0$, $h(x) = 1.23$. Substituting $0$ for $x$ and $1.23$ for $h(x)$ in $h(x) = Ca^x$ yields $1.23 = Ca^0$, or $1.23 = C$. Substituting $1.23$ for $C$ in $h(x) = Ca^x$ yields $h(x) = 1.23a^x$. It's also given that when $x = 2$, $h(x) = 1.54$. Substituting $2$ for $x$ and $1.54$ for $h(x)$ in $h(x) = 1.23a^x$ yields $1.54 = 1.23a^2$. Dividing each side of this equation by $1.23$ yields $\frac{1.54}{1.23} = \frac{1.23a^2}{1.23}$, or $a^2$ is approximately equal to $1.252$. Since $a$ is positive, $a$ is approximately equal to $\sqrt{1.252}$, or $1.12$. Substituting $1.12$ for $a$ in $h(x) = 1.23a^x$ yields $h(x) = 1.23(1.12)^x$.
Choice A is incorrect. When $x = 0$, the value of $h(x)$ in this function is equal to $1.12$ rather than $1.23$, and it is decreasing rather than increasing.
Choice B is incorrect. When $x = 0$, the value of $h(x)$ in this function is equal to $1.12$ rather than $1.23$.
Choice C is incorrect. This function is decreasing rather than increasing.$EXPL$ WHERE id = 'f423771c' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that function $g$ is exponential. Therefore, an equation defining $g$ can be written in the form $g(x) = a(b)^x$, where $a$ and $b$ are constants. The table shows that when $x = 0$, $g(x) = 1$. Substituting $0$ for $x$ and $1$ for $g(x)$ in the equation $g(x) = a(b)^x$ yields $1 = a(b)^0$, which is equivalent to $1 = a$. Substituting $1$ for $a$ in the equation $g(x) = a(b)^x$ yields $g(x) = (b)^x$. The table also shows that when $x = 1$, $g(x) = \frac{1}{25}$. Substituting $1$ for $x$ and $\frac{1}{25}$ for $g(x)$ in the equation $g(x) = (b)^x$ yields $\frac{1}{25} = (b)^1$, which is equivalent to $\frac{1}{25} = b$. Substituting $\frac{1}{25}$ for $b$ in the equation $g(x) = (b)^x$ yields $g(x) = \left(\frac{1}{25}\right)^x$.
Choice A is incorrect. For this function, $g(1)$ is equal to $-25$, not $\frac{1}{25}$.
Choice B is incorrect. For this function, $g(1)$ is equal to $-\frac{1}{25}$, not $\frac{1}{25}$.
Choice C is incorrect. For this function, $g(1)$ is equal to $25$, not $\frac{1}{25}$.$EXPL$ WHERE id = 'ff8c5844' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that the relationship between $t$ and $n$ is exponential. The table shows that the value of $n$ increases as the value of $t$ increases. Therefore, the relationship between $t$ and $n$ can be represented by an increasing exponential equation of the form $n = a(1 + b)^t$, where $a$ and $b$ are positive constants. The table shows that when $t = 0$, $n = 604$. Substituting $0$ for $t$ and $604$ for $n$ in the equation $n = a(1 + b)^t$ yields $604 = a(1 + b)^0$, which is equivalent to $604 = a(1)$, or $604 = a$. Substituting $604$ for $a$ in the equation $n = a(1 + b)^t$ yields $n = 604(1 + b)^t$. The table also shows that when $t = 1$, $n = 606.42$. Substituting $1$ for $t$ and $606.42$ for $n$ in the equation $n = 604(1 + b)^t$ yields $606.42 = 604(1 + b)^1$, or $606.42 = 604(1 + b)$. Dividing both sides of this equation by $604$ yields approximately $1.004 = 1 + b$. Subtracting $1$ from both sides of this equation yields that the value of $b$ is approximately $0.004$. Substituting $0.004$ for $b$ in the equation $n = 604(1 + b)^t$ yields $n = 604(1 + 0.004)^t$. Therefore, of the choices, choice C best represents the relationship between $t$ and $n$.
Choice A is incorrect and may result from conceptual or calculation errors.
Choice B is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '52b1700c' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The vertex of the graph of a quadratic equation is where it reaches its minimum or maximum value. When a quadratic equation is written in the form $y = a(x - h)^2 + k$, the vertex of the parabola represented by the equation is $(x, y) = (h, k)$. In the given equation $y = -16(x - 5.6)^2 + 502$, the value of $h$ is $5.6$ and the value of $k$ is $502$. It follows that the vertex of the graph of this equation in the xy-plane is $(x, y) = (5.6, 502)$. Additionally, since $a = -16$ in the given equation, the graph of the quadratic equation opens down, and the vertex represents a maximum. It's given that the value of $y$ represents the estimated height, in feet, of the toy rocket $x$ seconds after it is launched into the air. Therefore, this toy rocket reaches an estimated maximum height of $502$ feet $5.6$ seconds after it is launched into the air.
Choice A is incorrect. The $16$ in the equation is an indicator of how narrow the graph of the equation is rather than where it reaches its maximum.
Choice C is incorrect. The $16$ in the equation is an indicator of how narrow the graph of the equation is rather than where it reaches its maximum.
Choice D is incorrect. This is an interpretation of the vertex of the graph of the equation $y = -16(x - 502)^2 + 5.6$, not of the equation $y = -16(x - 5.6)^2 + 502$.$EXPL$ WHERE id = 'cb29c54c' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. For a quadratic function defined by an equation of the form $p(x) = a(x - h)^2 + k$, where $a$, $h$, and $k$ are constants and $a > 0$, the minimum value of the function is $k$. Subtracting $57$ from both sides of the given equation yields $p(x) = x^2 - 57$. This function is in the form $p(x) = a(x - h)^2 + k$, where $a = 1$, $h = 0$, and $k = -57$. Therefore, the minimum value of the function $p$ is $-57$.
Choice A is incorrect and may result from conceptual or calculation errors.
Choice C is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '39714777' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that a rectangle has a length that is $15$ times its width. It's also given that the function $y = (15w)(w)$ represents this situation, where $y$ is the area, in square feet, of the rectangle and $y > 0$. The area of a rectangle can be calculated by multiplying the rectangle's length by its width. Since the rectangle has a length that is $15$ times its width, it follows that $w$ represents the width of the rectangle, in feet, and $15w$ represents the length of the rectangle, in feet. Therefore, the best interpretation of $15w$ in this context is that it's the length of the rectangle, in feet.
Choice B is incorrect. This is the best interpretation of $y$, not $15w$, in the given function.
Choice C is incorrect and may result from conceptual errors.
Choice D is incorrect. This is the best interpretation of $w$, not $15w$, in the given function.$EXPL$ WHERE id = 'beca03de' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. Standard deviation measures the spread of a given data set from its mean. In a data set with a smaller standard deviation, there are more values close to the mean. In a data set with a greater standard deviation, there are more values farther from the mean. The two histograms shown have the same scale on the horizontal axis. Therefore, their standard deviations can be compared by visually comparing the spreads of their histograms. The distribution summarized by each histogram is symmetric. Therefore, the mean of the data set for each histogram is a value in the middle bar of that histogram. The middle bar of each histogram has a value of at least $30$ thousand units sold but less than $35$ thousand units sold. Therefore, the mean of the data set for each histogram is at least $30$ thousand and less than $35$ thousand. The histogram for company A shows all the values in that data set are close to the mean. For company B, the histogram shows there are fewer values close to the mean and more values farther from the mean. Therefore, the standard deviation of number of units sold for company A is less than the standard deviation of number of units sold for company B.
Choice B is incorrect and may result from conceptual or calculation errors.
Choice C is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '25fc031a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{1}{5}$. The mean of the list of numbers is found by dividing the sum of the numbers by the number of values in the list. Since there are 5 numbers in the list, the mean is $\frac{1}{5}$ of the sum of the numbers. Note that 1/5 and .2 are examples of ways to enter a correct answer.$EXPL$ WHERE id = '8193e8cd' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The median of a set of numbers is the middle number when the values in the set are ordered from least to greatest. There are 33 fish, so in an ordered list of the weights, the 17th value would be the median weight. The 10 fish in tank A weigh the least, and these 10 weights would be the first 10 values on the ordered list. The 11 fish in tank B have the next set of higher weights, and so would be the 11th through 21st weights in the ordered list, which includes the median weight as the 17th value. The fish in tank B weigh at least 5 ounces but no more than 13 ounces; of the given choices, only 8 ounces falls within this range of values.
Choice A is incorrect. It's given that tank A has ten fish weighing less than 5 ounces. Since there are more than ten fish in tanks B and C combined, the median weight cannot be less than 5 ounces. Choice C and D are incorrect. It's given that tank C has twelve fish weighing more than 13 ounces. There are more than twelve fish in tanks A and B combined, so the median weight can't be more than 13 ounces.$EXPL$ WHERE id = '9e2bf782' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is 0. Any nine consecutive integers can be written as $k$, $k + 1$, $k + 2$, $k + 3$, $k + 4$, $k + 5$, $k + 6$, $k + 7$, $k + 8$. The mean of the integers is their sum divided by 9: $\frac{k + (k + 1) + (k + 2) + \dots + (k + 8)}{9} = \frac{9k + 36}{9}$, which simplifies to $k + 4$. So $a = k + 4$. Since there is an odd number of integers (nine), the median is the integer in the middle when all the integers are ordered from least to greatest: $k + 4$. So $b = k + 4$. Therefore, $|a - b| = |(k + 4) - (k + 4)|$, which is 0.$EXPL$ WHERE id = '881ef5f5' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The mean of a data set is the sum of the values divided by the number of values. The mean of data set A is $\frac{45}{9}$, or 5. The mean of data set B is $\frac{145}{10}$, or 14.5. Thus, the means are different. The median of a data set is the middle value when the values are ordered from least to greatest. The medians of data sets A and B are both 5. Therefore, the medians are the same, so only the means are different.
Choices B, C, and D are incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '9110c120' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The median weight is found by ordering the horses' weights from least to greatest and then determining the middle value from this list of weights. Decreasing the value for the horse with the lowest weight doesn't affect the median since it's still the lowest value.
Choice A is incorrect. The mean is calculated by finding the sum of all the weights of the horses and then dividing by the number of horses. Decreasing one of the weights would decrease the sum and therefore decrease the mean. Choice C is incorrect. Range is the difference between the highest and lowest weights, so decreasing the lowest weight would increase the range. Choice D is incorrect. Standard deviation is calculated based on the mean weight of the horses. Decreasing one of the weights decreases the mean and therefore would affect the standard deviation.$EXPL$ WHERE id = '5c3c2e3c' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $29$. The range of a data set is the difference between its maximum value and its minimum value. For the data set shown, the maximum score is $52$ and the minimum score is $23$. The difference between those scores is $52 - 23$, or $29$. Therefore, the range of the $7$ scores shown is $29$.$EXPL$ WHERE id = 'f52123e0' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. Standard deviation is a measure of the spread of a data set from its mean. The dot plot for class A and the dot plot for class B have the same shape. Thus, the frequency distributions for both class A and class B are the same. Since both class A and class B have the same frequency distribution of glue sticks brought in by each student, it follows that both class A and class B have the same spread of the number of glue sticks brought in by each student from their respective means. Therefore, the standard deviation of the number of glue sticks brought in by each student for class A is equal to the standard deviation of the number of glue sticks brought in by each student for class B.
Choice A is incorrect and may result from conceptual or calculation errors.
Choice C is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'd94018fd' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $19$. The minimum value of a data set is the least value in the data set. The frequency refers to the number of times a value occurs. The given table shows that for this data set, the value $19$ occurs $7$ times, the value $21$ occurs $1$ time, the value $23$ occurs $7$ times, and the value $25$ occurs $4$ times. Therefore, of the values $19$, $21$, $23$, and $25$ given in the data set, the minimum value of the data set is $19$.$EXPL$ WHERE id = '560fab82' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. If the values in a data set are ordered from least to greatest, the median of the data set will be the middle value. Since each data set in the choices is ordered and contains exactly 9 data values, the 5th value in each is the median. It follows that the median of the data set in choice C is 32. The sum of the positive differences between 32 and each of the values that are less than 32 is significantly smaller than the sum of the positive differences between 32 and each of the values that are greater than 32. If 32 were the mean, these sums would have been equal to each other. Therefore, the mean of this data set must be greater than 32. This can also be confirmed by calculating the mean as the sum of the values divided by the number of values in the data set: $\frac{2 + 4 + 8 + 16 + 32 + 64 + 128 + 256 + 512}{9} = 113\frac{5}{9}$.
Choices A and B are incorrect. Each of the data sets in these choices is symmetric with respect to its median, so the mean and the median for each of these choices are equivalent. Choice D is incorrect. The median of this data set is 207. Since the sum of the positive differences between 207 and each of the values less than 207 is greater than the sum of the positive differences between 207 and each value greater than 207 in this data set, the mean must be less than the median.$EXPL$ WHERE id = 'be00d896' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The median of a data set is the middle value when the data is in ascending or descending order. In ascending order, the gas prices are \$3.609, \$3.679, \$3.699, \$3.729, and \$3.729. The middle number of this list is 3.699, so it follows that \$3.699 is the median gas price.
Choice A is incorrect. When the gas prices are listed in ascending order, this value isn't the middle number. Choice B is incorrect. This value represents the mean gas price. Choice D is incorrect. This value represents both the mode and the maximum gas price.$EXPL$ WHERE id = '7b65bb28' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $3{,}630$. The mean of a data set is the sum of the values in the data set divided by the number of values in the data set. The sum of the masses, in grams, of these alpine marmots is $4{,}010 + 4{,}010 + 3{,}030 + 4{,}050 + 3{,}050$, or $18{,}150$ grams. The number of alpine marmots in the data set is $5$. Therefore, the mean mass, in grams, of these $5$ alpine marmots is $\frac{18{,}150}{5}$, or $3{,}630$.$EXPL$ WHERE id = 'a29e89fc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The median is the middle value in a data set when the data are arranged in order from least to greatest. Since there are $15$ values in data set A, the median is the $8\text{th}$ value. The $8\text{th}$ value is $23$, so the median of data set A is $23$. The range is found by subtracting the minimum value in a data set from the maximum value. The minimum value in data set A is $22$ and the maximum value is $26$. Therefore, the range of data set A is $26 - 22$, or $4$. It's given that data set B is created by adding $46$ to each of the values in data set A. Therefore, the $8\text{th}$ value in data set B is $23 + 46$, or $69$, so the median of data set B is $69$. The minimum value in data set B is $22 + 46$, or $68$, and the maximum value is $26 + 46$, or $72$. Therefore, the range of data set B is $72 - 68$, or $4$. Since the median of data set A is $23$, and the median of data set B is $69$, the median of data set B is greater than the median of data set A. Since the ranges of data sets A and B are both $4$, the range of data set B is equal to the range of data set A.
Choice B is incorrect and may result from conceptual or calculation errors.
Choice C is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '578e26ae' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is 1.3. The median number of tourists is found by ordering the number of tourists from least to greatest and determining the middle value from this list. When the number of tourists in 2012 is ordered from least to greatest, the middle value, or the fifth number, is 46.4 million. When the number of tourists in 2013 is ordered from least to greatest, the middle value, or the fifth number, is 47.7 million. The difference between these two medians is $47.7\text{ million} - 46.4\text{ million} = 1.3\text{ million}$. Note that 1.3 and 13/10 are examples of ways to enter a correct answer.$EXPL$ WHERE id = '07f2829b' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. If $x$ is 6, then the five numbers in the given list are 15, 14, 18, 17, 6. The mean of these five numbers is the sum of all the values divided by the number of values, or $\frac{15 + 14 + 18 + 17 + 6}{5} = \frac{70}{5} = 14$. The median of these five numbers can be found by ordering the numbers from least to greatest and determining the middle value. When ordered from least to greatest, the numbers in the given list are 6, 14, 15, 17, 18, and the middle value is 15. Since the mean is 14 and the median is 15, the mean and median aren't equal when $x$ is 6.
Choices B, C, and D are incorrect. If any of these values is substituted for $x$, the mean and median of the data set would be equal.$EXPL$ WHERE id = 'd0efc1dd' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Standard deviation is a measure of spread, so data sets with larger standard deviations tend to have larger spread. The standard deviation of the heights of the men in Group B is larger than the standard deviation of the heights of the men in Group A. Therefore, the heights of the men in Group B had a larger spread than the heights of the men in Group A.
Choice A is incorrect. If two data sets are identical, they will have equivalent means and equivalent standard deviations. Since the two data sets have different standard deviations, they cannot be identical. Choice B is incorrect. Without knowing the maximum value for each data set, it's impossible to know which group contained the tallest participant. Choice D is incorrect. Since the means of the two groups are equivalent, the medians could also be the same or could be different, but it's impossible to tell from the given information.$EXPL$ WHERE id = '3f2ee20a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $14$. The maximum value is the largest value in the data set. The frequency refers to the number of times a data value occurs. The given frequency table shows that for this data set, the data value $6$ occurs three times, the data value $7$ occurs three times, the data value $8$ occurs eight times, the data value $9$ occurs eight times, the data value $10$ occurs nine times, the data value $11$ occurs eleven times, the data value $12$ occurs nine times, the data value $13$ occurs zero times, and the data value $14$ occurs six times. Therefore, the maximum data value in the data set is $14$.$EXPL$ WHERE id = 'a456cfd2' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. If a data set contains an even number of data values, when the data values are listed in ascending or descending order, the median is between the two middle values. The given data set contains $8$ values. When listed in ascending order, the data set is $4, 4, 4, 5, 5, 6, 10, 18$ and the two middle values are $5$ and $5$. Since the two middle values are the same, the median must be $5$.
Choice A is incorrect. This value is between the two middle values in the list shown, not the two middle values when the data values are listed in ascending or descending order.
Choice C is incorrect. This is the mean, not the median, of the data set.
Choice D is incorrect. This is the range, not the median, of the data set.$EXPL$ WHERE id = 'a5b069b4' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The mode is the data value with the highest frequency. So for the data shown, the mode is 18. The median is the middle data value when the data values are sorted from least to greatest. Since there are 20 ages ordered, the median is the average of the two middle values, the 10th and 11th, which for these data are both 19. Therefore, the median is 19. The mean is the sum of the data values divided by the number of the data values. So for these data, the mean is $\frac{(18 \times 6) + (19 \times 5) + (20 \times 4) + (21 \times 2) + (22 \times 1) + (23 \times 1) + (30 \times 1)}{20} = 20$. Since the mode is 18, the median is 19, and the mean is 20, mode $<$ median $<$ mean.
Choices B and D are incorrect because the mean is greater than the median. Choice C is incorrect because the median is greater than the mode.
Alternate approach: After determining the mode, 18, and the median, 19, it remains to determine whether the mean is less than 19 or more than 19. Because the mean is a balancing point, there is as much deviation below the mean as above the mean. It is possible to compare the data to 19 to determine the balance of deviation above and below the mean. There is a total deviation of only 6 below 19 (the 6 values of 18); however, the data value 30 alone deviates by 11 above 19. Thus the mean must be greater than 19.$EXPL$ WHERE id = '4c774b00' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that the price of the collectible card was \$15.50 in March and \$17.36 in April. It's also given that the price of the collectible card in April was $p\%$ of the price in March. It follows that \$17.36 is $p\%$ of \$15.50. Therefore, the value of $p$ can be calculated by solving the equation $17.36 = \left(\frac{p}{100}\right)(15.50)$, or $17.36 = \frac{15.50p}{100}$. Multiplying each side of this equation by $100$ yields $1{,}736 = 15.50p$. Dividing each side of this equation by $15.50$ yields $112 = p$. Therefore, the value of $p$ is $112$.
Choice A is incorrect. $12\%$ is the percent increase in the price of the collectible card from March to April.
Choice B is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'd72a2b4d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that the number of coins in the collection increased from $9$ to $90$. It follows that the number of coins in the collection increased by $90 - 9$, or $81$. Let $x\%$ represent the percentage that $81$ is of $9$. The value of $x$ can be found using the proportion $\frac{81}{9} = \frac{x}{100}$, or $9 = \frac{x}{100}$. Multiplying both sides of this equation by $100$ yields $900 = x$. Thus, when the number of coins in the collection increased from $9$ to $90$, the percent increase was $900\%$.
Choice A is incorrect and may result from conceptual or calculation errors.
Choice B is incorrect and may result from conceptual or calculation errors.
Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = 'ad1d6adb' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. If the stove's value depreciates by 20% of the previous year's estimated value, then each year it retains 100% $-$ 20% = 80%, or 0.80, of the previous year's estimated value. Since the stove's value was \$800 when Thomas installed it, the estimated value after two years would be $(0.80)(0.80)(\$800) = \$512$.
Choice A is incorrect. This is the value of the stove if each year it had depreciated by 20% of the original value rather than by 20% of the previous year's estimated value. Choice C is incorrect and may be the result of a computational error. Choice D is incorrect. This is the estimated value of the stove 1 year after Thomas installed it, not 2 years.$EXPL$ WHERE id = '566759ef' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $27$. It's given that $6\%$ of the $450$ tiles in a box are black. Therefore, the number of black tiles in the box can be calculated by multiplying the number of tiles in the box by $\frac{6}{100}$, which is equivalent to $450\left(\frac{6}{100}\right)$, or $27$.$EXPL$ WHERE id = 'dccdb20c' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $52$. It's given that $13$ is $p\%$ of $25$. It follows that $\frac{13}{25} = \frac{p}{100}$. Multiplying both sides of this equation by $100$ gives $52 = p$. Therefore, the value of $p$ is $52$.$EXPL$ WHERE id = 'e9f4521a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $161$. For a number to be $40\%$ greater than $115$, it follows that the number is $(100\% \text{ of } 115) + (40\% \text{ of } 115)$, which can be written as $\frac{100}{100}(115) + \frac{40}{100}(115)$. This expression is equivalent to $1(115) + 0.4(115)$, or $1.4(115)$, which is equal to $161$. Therefore, $161$ is $40\%$ greater than $115$.$EXPL$ WHERE id = '7b731fc3' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $450$. Let $x$ represent the number that $432$ is $96\%$ of. This can be written as $\left(\frac{96}{100}\right)x = 432$, or $0.96x = 432$. Dividing both sides of this equation by $0.96$ yields $x = 450$. Therefore, $432$ is $96\%$ of $450$.$EXPL$ WHERE id = '94c65646' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $184$. It's given in the table that there are $375$ objects in group A and $690$ objects in group C. It's also given that the number of objects in group C is $p\%$ of the number of objects in group A. Therefore, $690$ is $p\%$ of $375$, which can be represented by $690 = \left(\frac{p}{100}\right)(375)$, or $690 = 3.75p$. Dividing both sides of this equation by $3.75$ yields $184 = p$. Therefore, the value of $p$ is $184$.$EXPL$ WHERE id = '7f84b136' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $10$. It's given that the amount of Hanna's food order was \$50 and that Hanna gave a tip of $20\%$ of the amount of the bill. $20\%$ of $50$ can be calculated as $\left(\frac{20}{100}\right)(50)$, which yields $\frac{1000}{100}$, or $10$. Therefore, the amount, in dollars, of the tip Hanna gave is $10$.$EXPL$ WHERE id = 'c256b723' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. To find the percent increase of the customer's water bill, the absolute increase of the bill, in dollars, is divided by the original amount of the bill, and the result is multiplied by 100%, as follows: $\frac{79.86 - 75.74}{75.74} \approx 0.054$; $0.054 \times 100\% = 5.4\%$.
Choice A is incorrect. This choice is the difference $79.86 - 75.74$ rounded to the nearest tenth, which is the (absolute) increase of the bill's amount, not its percent increase. Choice B is incorrect and may be the result of some calculation errors. Choice C is incorrect and is the result of dividing the difference between the two bill amounts by the new bill amount instead of the original bill amount.$EXPL$ WHERE id = 'b2f6f17d' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. The decimal equivalent of 6% is 0.06. Since increasing the number $n$ by 6% yields the number 318, this situation can be represented by the equation $n(1 + 0.06) = 318$, or $n(1.06) = 318$. Dividing both sides of this equation by 1.06 yields $n = 300$.
Choice A is incorrect. This is the result when $n$ is increased by 60%, not by 6%. Choice B is incorrect. This is the approximate result of decreasing 318 by 6%. Choice D is incorrect. This is the approximate result of increasing 318 by 6%.$EXPL$ WHERE id = '96a45430' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that in a group, $40\%$ of the items are red. It follows that the number of red items in the group can be represented by $0.4x$, where $x$ represents the total number of items in the group. It's also given that of all the red items in the group, $30\%$ also have stripes. It follows that the number of items in the group that are red and have stripes can be represented by $0.3(0.4x)$, or $0.12x$. The expression $0.12x$ represents $12\%$ of $x$. Since $x$ represents the total number of items in the group, it follows that $12\%$ of the items in the group are red and have stripes.
Choice A is incorrect and may result from subtracting $30\%$ from $40\%$ rather than calculating $30\%$ of $40\%$.
Choice C is incorrect and may result from adding $30\%$ and $40\%$ rather than calculating $30\%$ of $40\%$.
Choice D is incorrect and may result from calculating the percentage that $30\%$ is of $40\%$ rather than calculating $30\%$ of $40\%$.$EXPL$ WHERE id = '8cbf1415' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Let $x$ be the 2015 population of Greenville. It's given that the population increased by $7\%$ from 2015 to 2016. The increase in population can be written as $(0.07)x$. The 2016 population of Greenville is given as the sum of the 2015 population of Greenville and the increase in population from 2015 to 2016. This can be rewritten as $x + (0.07)x$, or $1.07x$. Therefore, the value of $k$ is $1.07$.
Choice A is incorrect. This is the percent, represented as a decimal, that the population increased from 2015 to 2016, not the value of $k$.
Choice B is incorrect and may result from conceptual or calculation errors.
Choice D is incorrect. This is the value of $k$ if the population increased by $70\%$, not $7\%$, from 2015 to 2016.$EXPL$ WHERE id = 'ba61d95f' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. It's given that the value of $z$ is $1.13$ times $100$. This can be written as $z = (1.13)(100)$, which is equivalent to $z = (1 + 0.13)(100)$, or $z = \left(1 + \frac{13}{100}\right)(100)$. It follows that the value of $z$ is $100\%$ of $100$ plus $13\%$ of $100$. Therefore, the value of $z$ is $13\%$ greater than $100$.
Choice A is incorrect. This gives a value of $z$ that is $1.113$, not $1.13$, times $100$.
Choice C is incorrect. This gives a value of $z$ that is $2.30$, not $1.13$, times $100$.
Choice D is incorrect. This gives a value of $z$ that is $3.13$, not $1.13$, times $100$.$EXPL$ WHERE id = '709e04de' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that the number $k$ is 36% greater than 50. Therefore, the value of $k$ is the number 50 plus 36% of 50. This can be rewritten as $k = 50 + \left(\frac{36}{100}\right)(50)$. Multiplying the terms $\left(\frac{36}{100}\right)(50)$ yields 18, so $k = 50 + 18$, or $k = 68$. It's also given that $k$ is the product of 50 and $r$, which can be rewritten as $k = 50r$. Substituting 68 for $k$ yields $68 = 50r$. Dividing both sides of this equation by 50 yields $r = 1.36$.
Choice A is incorrect. This is the percentage that $k$ is greater than 50. Choice B is incorrect and may result from a calculation error. Choice D is incorrect. This would be the value of $r$ if $k$ were 36% of 50, instead of 36% greater than 50.$EXPL$ WHERE id = '8e2e424e' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. Increasing the positive quantity $x$ by 9% is the result of adding 9% of $x$ to $x$. 9% of $x$ can be represented algebraically as $\frac{9}{100}x$, or $0.09x$. Adding this expression to $x$ yields $x + 0.09x$, or $1.09x$.
Choice B is incorrect. This represents 9% of $x$. Choice C is incorrect. This represents increasing $x$ by 9, not by 9%. Choice D is incorrect. This represents increasing $x$ by 0.09, not by 9%.$EXPL$ WHERE id = '8a714fa1' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. It's given that the population of City A increased by $7\%$ from $2015$ to $2016$. Therefore, the population of City A in $2016$ includes $100\%$ of the population of City A in $2015$ plus an additional $7\%$ of the population of City A in $2015$. This means that the population of City A in $2016$ is $107\%$ of the population in $2015$. Thus, the population of City A in $2016$ is $\frac{107}{100}$, or $1.07$, times the $2015$ population. Therefore, the value of $k$ is $1.07$.
Choice A is incorrect. This would be the value of $k$ if the population in $2016$ was $7\%$ of the population in $2015$.
Choice B is incorrect. This would be the value of $k$ if the population in $2016$ was $70\%$ of the population in $2015$.
Choice D is incorrect. This would be the value of $k$ if the population increased by $70\%$, not $7\%$, from $2015$ to $2016$.$EXPL$ WHERE id = '121dc44f' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The result of increasing a positive quantity $w$ by $x\%$ can be represented by the expression $\left(1 + \frac{x}{100}\right)w$. Therefore, the result of increasing a positive quantity $w$ by $43\%$ can be found by substituting $43$ for $x$ in the expression $\left(1 + \frac{x}{100}\right)w$, which gives $\left(1 + \frac{43}{100}\right)w$, or $1.43w$. Thus, the expression $1.43w$ represents the result of increasing a positive quantity $w$ by $43\%$.
Choice B is incorrect. This is the result of decreasing a positive quantity $w$ by $43\%$.
Choice C is incorrect. This is the result of increasing a positive quantity $w$ by $4{,}200\%$.
Choice D is incorrect. This is the result of decreasing a positive quantity $w$ by $57\%$.$EXPL$ WHERE id = '7cab9fe1' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $56$. It's given that Cedric had $35$ plants in his garden last year and that the number of plants in Cedric's garden this year is $60\%$ greater than the number of plants in his garden last year. It follows that the number of plants in Cedric's garden this year is $35$ plus $60\%$ of $35$, which is equal to $35 + 35\left(\frac{60}{100}\right)$, or $35 + 35(0.6)$. This expression is equivalent to $35 + 21$, or $56$. Therefore, Cedric has $56$ plants in his garden this year.$EXPL$ WHERE id = 'd693f563' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice C is correct. Of the 1,300,000 units sold during the first month, 15% were returned, so $(1{,}300{,}000)(0.15) = 195{,}000$ units were returned during the first month. If the units were sold and returned at the same rate for the next 5 months, then a total of $(195{,}000)(6) = 1{,}170{,}000$ smartphone units were returned during the 6-month period.
Choice A is incorrect. This is the number of units that were returned in 1 month. Choice B is incorrect. This is the number of units that were returned in 5 months. Choice D is incorrect. This is the number of units sold and not returned during the first 6 months.$EXPL$ WHERE id = '63573fea' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $324$. It's given that $1{,}250$ people attended the first information session, and that $72\%$ of the people who attended the first information session attended the second information session. Therefore, the number of people who attended the first and second information sessions can be found by calculating $72\%$ of $1{,}250$, which is equal to $1{,}250\left(\frac{72}{100}\right)$, or $900$. It's also given that $36\%$ of the people who attended the first and second information sessions attended the third information session. Since $900$ people attended the first and second information sessions, the number of people who attended the first, second, and third information sessions can be found by calculating $36\%$ of $900$, which is equal to $900\left(\frac{36}{100}\right)$, or $324$. Therefore, $324$ people attended all three information sessions.$EXPL$ WHERE id = '022e9894' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $110$. Let $x$ represent the total number of items in the sample. It's given that $80\%$ of the items are faulty and that there are $88$ faulty items in the sample. Therefore, $80\%$ of $x$ is $88$. Since $80\%$ can be rewritten as $\frac{80}{100}$, it follows that $\frac{80}{100}x = 88$. Multiplying both sides of this equation by $100$ yields $80x = 8{,}800$. Dividing both sides of this equation by $80$ yields $x = 110$. Therefore, there are $110$ total items in the sample.$EXPL$ WHERE id = '05195d8a' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It's given that there are 2 hybrid cars priced at no more than \$25,000. It's also given that there are 14 cars total for sale. Therefore, the probability of selecting a hybrid priced at no more than \$25,000 when one car is chosen at random is $\frac{2}{14} = \frac{1}{7}$.
Choice B is incorrect. This is the probability of selecting a hybrid car priced greater than \$25,000 when choosing one car at random. Choice C is incorrect. This is the probability, when choosing randomly from only the hybrid cars, of selecting one priced at no more than \$25,000. Choice D is incorrect. This is the probability of selecting a hybrid car when selecting at random from only the cars priced greater than \$25,000.$EXPL$ WHERE id = 'b1b5300b' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. The table shows that there are a total of 16 kittens that have a chocolate-colored coat. Of the 16 with a chocolate-colored coat, 12 have deep blue eyes. Therefore, the fraction of chocolate-colored kittens with deep blue eyes is simply the ratio of those two numbers, or $\frac{12}{16}$.
Choice A is incorrect; this is the fraction of all chocolate-colored kittens. Choice B is incorrect; this is the fraction of kittens with deep blue eyes that have a chocolate-colored coat. Choice C is incorrect; this is the fraction of cream-tortoiseshell-colored kittens with deep blue eyes.$EXPL$ WHERE id = 'e1ad3d41' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. The total number of state parks in the state is $20 + 5 + 8 + 4 = 37$. According to the table, 5 of these have camping facilities but not bicycle paths. Therefore, if a state park is selected at random, the probability that it has camping facilities but not bicycle paths is $\frac{5}{37}$.
Choice B is incorrect. This is the probability that a state park selected at random from the state parks with camping facilities does not have bicycle paths. Choice C is incorrect. This is the probability that a state park selected at random from the state parks with bicycle paths does not have camping facilities. Choice D is incorrect. This is the probability that a state park selected at random from the state parks without bicycle paths does have camping facilities.$EXPL$ WHERE id = '0301c5dc' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that there are $7$ red, $4$ white, $33$ blue, and $33$ yellow cubes in the bag. Therefore, there are a total of $7 + 4 + 33 + 33$, or $77$, cubes in the bag. If the cube is neither blue nor yellow, then it must be either red or white. Therefore, the probability of selecting a cube that is neither blue nor yellow is equivalent to the probability of selecting a cube that is either red or white. If one of these cubes is selected at random, the probability of selecting a cube that is either red or white is equal to the sum of the number of red cubes and white cubes divided by the total number of cubes in the bag. There are $7$ red cubes, $4$ white cubes, and $77$ total cubes in the bag. Therefore, the probability of selecting a red or white cube is $\frac{7 + 4}{77}$, which is equivalent to $\frac{11}{77}$, or $\frac{1}{7}$. Thus, if one cube is selected at random, the probability of selecting a cube that is neither blue nor yellow is $\frac{1}{7}$.
Choice A is incorrect. This is the probability of selecting a cube that is either blue or yellow, rather than the probability of selecting a cube that is neither blue nor yellow.
Choice B is incorrect and may result from conceptual or calculation errors.
Choice C is incorrect and may result from conceptual or calculation errors.$EXPL$ WHERE id = '0ae37ff3' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice D is correct. It's given that at a movie theater, there are a total of $350$ customers and that each customer is located in either theater A, theater B, or theater C. If the probability of selecting a customer in theater A is $0.48$, then $(0.48)(350)$, or $168$, customers are located in theater A. If the probability of selecting a customer in theater B is $0.24$, then $(0.24)(350)$, or $84$, customers are located in theater B. It follows that there are $168 + 84$, or $252$, customers in theater A and theater B. Therefore, there are $350 - 252$, or $98$, customers in theater C.
Choice A is incorrect. This is the percent, not the number, of the customers that are located in theater C.
Choice B is incorrect and may result from conceptual or calculation errors.
Choice C is incorrect. This is the number of customers that are located in theater B, not theater C.$EXPL$ WHERE id = '1fc4f47b' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{1}{14}$. If one vertex of the polygon is selected at random, the probability that the letter $D$ will be at the selected vertex is equal to the number of vertices labeled with the letter $D$ divided by the total number of vertices. It's given that each vertex is labeled with one of the $14$ letters $A$ through $N$, with a different letter at each vertex. It follows that there is $1$ vertex labeled with the letter $D$. It's also given that the polygon is $14$-sided. It follows that there are a total of $14$ vertices. Thus, the probability that the letter $D$ will be at the selected vertex is $\frac{1}{14}$. Note that 1/14, .0714, and 0.071 are examples of ways to enter a correct answer.$EXPL$ WHERE id = '2df8f293' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. There were 64 days with no rain. It was a weekend day for 16 of those 64 days. So 16 out of 64 of the days with no rain were weekend days. Because the day is selected at random, each day has an equal chance of being selected, so the probability is $\frac{16}{64} = \frac{1}{4}$.
Choice A is incorrect. It is the probability that a day selected at random from any one of the days during the 12 weeks is a weekend day with no rain. Choice C is incorrect. It is the probability that a day selected at random from the weekend days has no rain. Choice D is incorrect. It is the probability that a day selected at random from the days with no rain is a weekday.$EXPL$ WHERE id = '912cd125' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $88$. It's given that there are a total of $275$ attendees and each attendee is assigned to either group A, group B, or group C. It's also given that if one of these attendees is selected at random, the probability of selecting an attendee who is assigned to group A is $0.44$ and the probability of selecting an attendee who is assigned to group B is $0.24$. It follows that there are $0.44(275)$, or $121$, attendees who are assigned to group A and $0.24(275)$, or $66$, attendees who are assigned to group B. The number of attendees who are assigned to group C is the number of attendees who are not assigned to group A or group B. In other words, the number of attendees who are assigned to group C is the total number of attendees minus the number of attendees who are assigned to group A and group B. Therefore, the number of attendees who are assigned to group C is $275 - 121 - 66$, or $88$.$EXPL$ WHERE id = '30db8f77' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. If 1,200 customers register for new accounts every day, then $(1{,}200)(5) = 6{,}000$ customers registered for new accounts in the first 5 days. Therefore, of the first 60,000 new accounts that were registered, $\frac{6{,}000}{60{,}000}$, or $\frac{1}{10}$, were registered in the first 5 days.
Choice A is incorrect. The fraction $\frac{1}{5}$ represents the fraction of accounts registered in 1 of the first 5 days. Choice C is incorrect and may result from conceptual or computation errors. Choice D is incorrect. The fraction $\frac{1}{50}$ represents the fraction of the first 60,000 accounts that were registered in 1 day.$EXPL$ WHERE id = '38a9ac45' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. The sample space is restricted to the presidents who were at least 50 years old when they first took office. Therefore, the sum of the values in the final four rows of the table, $13 + 11 + 7 + 3 = 34$, is the total number of presidents in the sample space. The number of presidents who were at least 60 years old is the sum of the values in the final two rows of the table: $7 + 3 = 10$. Thus, the fraction of the 34 presidents who were at least 50 years old when they first took office who were at least 60 years old is $\frac{10}{34}$.
Choice A is incorrect. This is the fraction of all presidents in the table who were at least 60 years old when they first took office. Choice C is incorrect and may result from treating the number of presidents who were between 50 and 59 years old when they first took office, instead of the number of presidents who were at least 50 years old, as the sample space. Choice D is incorrect and may result from a calculation error.$EXPL$ WHERE id = 'b6569d0e' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice A is correct. It is given that there are 180 female penguins in the exhibit. Therefore, $\frac{1}{3}$ of the female penguins is $\frac{1}{3} \times 180 = 60$ penguins. According to the table, there are 59 female chinstrap penguins, 27 female emperor penguins, 54 female gentoo penguins, and 40 female macaroni penguins. So the female chinstrap penguin population is the closest to 60, or $\frac{1}{3}$ of the total female population in the exhibit.
Choices B, C, and D are incorrect and may result from reading data from the table incorrectly. Since the total female penguin population is 180, $\frac{1}{3}$ of the total female penguin population is 60. The numbers of female emperor (27), female gentoo (54), and female macaroni (40) penguins are not as close to 60 as the number of female chinstrap penguins (59).$EXPL$ WHERE id = 'a3384df0' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$The correct answer is $\frac{13}{50}$. It's given that a box contains $13$ red pens and $37$ blue pens. If one of these pens is selected at random, the probability of selecting a red pen is the number of red pens in the box divided by the number of red and blue pens in the box. The number of red and blue pens in the box is $13 + 37$, or $50$. Since there are $13$ red pens in the box, it follows that the probability of selecting a red pen is $\frac{13}{50}$. Note that 13/50 and .26 are examples of ways to enter a correct answer.$EXPL$ WHERE id = '46b2e169' AND section = 'M';

UPDATE public.cb_questions SET explanation = $EXPL$Choice B is correct. In total, there are 6 people in the Human Resources department. Of those 6, 2 have a master's degree as their highest level of education. Therefore, the probability of an employee selected at random from the Human Resources department having a master's degree is $\frac{2}{6}$, which simplifies to $\frac{1}{3}$.
Choice A is incorrect; it is the probability that an employee selected at random from either department will be in the Human Resources department and have a master's degree. Choice C is incorrect; it is the probability that an employee with a master's degree selected at random will be in the Human Resources department. Choice D is incorrect; it is the probability that an employee selected at random from either department will have a master's degree.$EXPL$ WHERE id = 'f8696cd8' AND section = 'M';
COMMIT;
