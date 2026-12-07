import Event from './event.js';
import Render from './templater.js';
import {draggable} from '../utils.js';

let activeWindow = null;

class Win extends Event {
    constructor(data, force = false) {
        super();
        this.closed = false;
        this.onKeyDown = (event) => {
            if (event.key === 'Escape' || event.keyCode === 27) {
                event.stopPropagation();
                this.remove();
            }
        };

        if ((activeWindow) && (!force)) {
            activeWindow.remove();
        }

        $('.templateView .close').click();

        Render('helper-win', data).then((tpl) => {
            if (this.closed) {
                return;
            }
            this.$el = $(tpl);

            $('#container').append(this.$el);

            this.$el.find('.ikaeasy-window-close').click(() => {
                this.remove();
            });

            draggable($('.ikaeasy-window-header', this.$el), this.$el);

            $(document).on('keydown.esc', this.onKeyDown);

            this.getContent().css('max-height', $('body').height() - 250);

            // Хак нужен чтобы окно сразу не закрывалось если был открыт templateView через ссылку в адресной строке браузера
            if (!force) {
                this.activationTimer = setTimeout(() => {
                    activeWindow = this;
                }, 500);
            }

            this.emit('ready');
            this.off('ready');
        });
    }

    setToCenter() {
        let left = $('body').width() / 2 - this.$el.width() / 2;
        this.$el.css('left', left);
    }

    getContent() {
        return this.$el.find('.ikaeasy-window-content');
    }

    remove() {
        if (this.closed) {
            return;
        }
        this.closed = true;
        clearTimeout(this.activationTimer);
        $(document).off('keydown.esc', this.onKeyDown);
        this.$el?.remove();

        if (activeWindow === this) {
            activeWindow = null;
        }
        this.emit('close');
    }

    static removeActiveWindow() {
        if (activeWindow) {
            activeWindow.remove();
        }
    }
}

export default Win;
