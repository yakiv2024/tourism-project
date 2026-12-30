import { buildTransitionName, setTransitionName, shouldAnimate } from './motion.js';
import { describeHighlight, findMonth, isClimateFilter, monthsForFilter } from './climate-highlight.js';
 
let failed = 0;
 
function check(name: string, actual: unknown, expected: unknown): void {
    const same = JSON.stringify(actual) === JSON.stringify(expected);
    if (!same) {
        failed += 1;
    }
    console.log(`${same ? 'OK  ' : 'FAIL'} ${name}`, same ? '' : { actual, expected });
}
 
const fakeEscape = (value: string): string => value.replace(/[^a-z0-9_-]/gi, (char) => `\\${char}`);
 
check('shouldAnimate: підтримка є, рух дозволено', shouldAnimate(true, false), true);
check('shouldAnimate: підтримка є, рух зменшено', shouldAnimate(true, true), false);
check('shouldAnimate: підтримки немає', shouldAnimate(false, false), false);
check('shouldAnimate: підтримки немає, рух зменшено', shouldAnimate(false, true), false);
 
check('buildTransitionName: c1', buildTransitionName('c1', fakeEscape), 'item-c1');
check('buildTransitionName: 1f3a', buildTransitionName('1f3a', fakeEscape), 'item-1f3a');
check('buildTransitionName: пробіл', buildTransitionName('a b', fakeEscape), 'item-a\\ b');
 
check('isClimateFilter: best', isClimateFilter('best'), true);
check('isClimateFilter: winter', isClimateFilter('winter'), true);
check('isClimateFilter: all', isClimateFilter('all'), false);
check('monthsForFilter: best', monthsForFilter('best', [3, 4, 5]), [3, 4, 5]);
check('monthsForFilter: winter', monthsForFilter('winter', [3, 4, 5]), [12, 1, 2]);
check('monthsForFilter: none', monthsForFilter('none', [3, 4, 5]), []);
check('findMonth: Квітень', findMonth('Квітень'), 4);
check('findMonth: Невідомий', findMonth('Невідомий'), null);
check('describeHighlight: порожньо', describeHighlight([]), 'У таблиці немає місяців, які потрібно підсвітити.');
check('describeHighlight: два місяці', describeHighlight(['Квітень', 'Липень']), 'Підсвічено: Квітень, Липень.');
 
for (const id of ['c1', '1f3a', 'a b']) {
    const image = document.createElement('img');
    setTransitionName(image, id);
    console.log(`setTransitionName(${JSON.stringify(id)}) -> ${JSON.stringify(image.style.viewTransitionName)}`);
}
 
const bare = document.createElement('img');
bare.style.viewTransitionName = '1f3a';
console.log(`Без префікса: ${JSON.stringify(bare.style.viewTransitionName)}`);
 
console.log(failed === 0 ? 'Усі перевірки пройдено' : `Не пройдено: ${failed}`);
 