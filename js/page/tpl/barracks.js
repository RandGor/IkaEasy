import Parent from './dummy.js';
import { Resources, UnitIds } from '../../const.js';
import { parseTimeString, getInt } from '../../utils.js';

const RESOURCES_LIST = [Resources.CITIZENS, Resources.WOOD, Resources.SULFUR, Resources.WINE, Resources.GLASS];

function unitLimit(remaining, cost, selected = 0) {
    let limit = Infinity;
    for (const type of RESOURCES_LIST) {
        if (cost[type] > 0) {
            // Return this row's full cost before rounding, even for fractional input.
            const available = remaining[type] + selected * cost[type];
            limit = Math.min(limit, Math.floor(available / cost[type]));
        }
    }
    return Number.isFinite(limit) ? Math.max(0, limit) : 0;
}

class Page extends Parent {

    init() {
        this.ikariamPremiumToggle([$('.premiumOffer').closest('.contentBox01h'), '#premium_btn2']);
        this.prepare();

        this.updateUnitCount();
        this.checkRecruiting();
    }

    checkRecruiting() {
        let $container = $('#unitConstructionList');

        if (!$container.length) {
            Front.ikaeasyData.getCurrentCity().military.setTraining('units', []);
            return;
        }

        let units = [];
        let time = parseTimeString($container.find('#buildCountDown').text().trim());

        units.push({
            time: _.now() + time,
            type: 'units',
            units: this._checkRecruitingWrapper($container)
        });

        _.each($container.find('> .constructionBlock'), ($block) => {
            $block = $($block);
            let time = parseTimeString($block.find('> h4 span').text().trim());

            units.push({
                time: _.now() + time,
                type: 'units',
                units: this._checkRecruitingWrapper($block)
            });
        });

        Front.ikaeasyData.getCurrentCity().military.setTraining('units', units);
    }

    _checkRecruitingWrapper($container) {
        let result = {};

        _.each($container.find('> .army_wrapper'), ($w) => {
            $w = $($w);
            let m = $w.find('.army').attr('class').match(/\bs([0-9]+)/);

            if ((m) && (m.length)) {
                let unit = m[1];
                result[UnitIds[unit]] = getInt($w.find('.unitcounttextlabel').text().trim());
            }
        });

        return result;
    }

    updateUnitCount() {
        let military = this._city.military;
        function update(type, cnt) {
            military.setCount(type, getInt(cnt));
        }

        _.each($('#units li.unit'), ($li) => {
            $li = $($li);
            let unit = $li.attr('class').replace('unit', '').trim();
            update(unit, $li.find('.scroll_view').text());
        });
        military.markUpdated('units');
    }

    prepare() {
        this.destroy();
        if (!this.options.get('units_max', true)) return;

        this.$unitList = $('ul#units');
        if (!this.$unitList.length) return;

        const update = () => this.updateMaxUnits();
        const quantityField = '.forminput input.textfield';
        this.$unitList.on('input.ikaeasyMax change.ikaeasyMax', quantityField, (event) => {
            this.updateMaxUnits(event.currentTarget);
        });

        // The game can clamp the value on blur without changing the totals.
        // Native focusout bubbles after blur, even when jQuery simulates it earlier.
        this.onUnitFocusOut = (event) => {
            if (event.target.matches(quantityField)) update();
        };
        this.$unitList[0].addEventListener('focusout', this.onUnitFocusOut);

        const $buttons = this.$unitList.find('li.unit .forminput > .textfieldContainer > a');
        $buttons.each((index, button) => {
            $(button).data('ikaeasyMaxLabel', button.textContent).addClass('ikaeasy_barracks_max');
        });
        $buttons.on('click.ikaeasyMax', (event) => {
            event.preventDefault();
            const $button = $(event.currentTarget);
            const max = $button.data('ikaeasyMax');
            if (max > 0) {
                $button.closest('.forminput').find('input.textfield').val(max).click();
                update();
            }
        });
        this.addMaxValue();

        // Sliders can change input values silently, even after mouseup.
        // Both the barracks and shipyard update the totals outside the unit list.
        const costs = this.$unitList.closest('form').find('#accumulatedUnitCosts')[0];
        if (costs) {
            this.costObserver = new MutationObserver(update);
            this.costObserver.observe(costs, { childList: true, characterData: true, subtree: true });
        } else {
            this.$unitList.on('mouseup.ikaeasyMax click.ikaeasyMax', '.sliderinput', update);
        }
    }

    destroy() {
        this.costObserver?.disconnect();
        this.costObserver = null;
        this.$unitList?.[0]?.removeEventListener('focusout', this.onUnitFocusOut);
        this.onUnitFocusOut = null;
        this.$unitList?.off('.ikaeasyMax').find('.ikaeasy_barracks_max').each((index, button) => {
            const $button = $(button);
            $button.off('.ikaeasyMax').removeClass('ikaeasy_barracks_max')
                .text($button.data('ikaeasyMaxLabel')).removeData('ikaeasyMax ikaeasyMaxLabel');
        });
        this.$unitList = null;
    }

    _getResourceForUnit(type, $resources) {
        let resource = $resources.find(`li.${type}`);
        if (resource.length) {
            return getInt(resource.text());
        }

        return null;
    }

    addMaxValue() {
        this.cityResources = this._city.resources;
        this.resources = [];

        _.each(this.$unitList.find('li.unit'), (el) => {
            let $el = $(el);
            let $resources = $('ul.resources', $el);

            let unit = {};
            _.each(RESOURCES_LIST, (type) => {
                unit[type] = this._getResourceForUnit(type, $resources);
            });

            this.resources.push(unit);
        });

        this.updateMaxUnits();
    }

    updateMaxUnits(editedField = document.activeElement) {
        const remaining = { ...this.cityResources };
        const rows = Array.from(this.$unitList.find('li.unit'), (el, index) => {
            const field = el.querySelector('.forminput input.textfield');
            const value = Number(field?.value);
            const count = value > 0 && value <= Number.MAX_SAFE_INTEGER ? value : 0;
            return { el, field, count, cost: this.resources[index] };
        });

        function reserve({ cost, count }) {
            for (const type of RESOURCES_LIST) {
                if (cost[type] > 0) remaining[type] -= count * cost[type];
            }
        }

        // Keep the other selections intact while the game validates a typed value.
        const edited = rows.find(row => row.field === editedField);
        for (const row of rows) {
            if (row !== edited) reserve(row);
        }
        if (edited) {
            edited.count = Math.min(edited.count, unitLimit(remaining, edited.cost));
            reserve(edited);
        }

        for (const { el, cost, count } of rows) {
            const max = unitLimit(remaining, cost, count);
            const $btn = $('.ikaeasy_barracks_max', el);
            if ($btn.length && $btn.data('ikaeasyMax') !== max) {
                $btn.data('ikaeasyMax', max).text(` / ${max}`);
            }
        }
    }
}

export default Page;
