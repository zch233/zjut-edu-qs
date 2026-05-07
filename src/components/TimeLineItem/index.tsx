import type { FunctionalComponent } from 'vue';
import './style.less';

type TimeLineItemProps = {
    prefix?: string | VueNode;
    title?: string | VueNode;
};

export const TimeLineItem: FunctionalComponent<TimeLineItemProps> = (props, context) => {
    return (
        <div class='gupoTimeLineItem'>
            {props.prefix && <div class='gupoTimeLineItem-prefix'>{props.prefix || context.slots.prefix?.()}</div>}
            <div class='gupoTimeLineItem-main'>
                <div class='gupoTimeLineItem-main-header'>
                    <div class='gupoTimeLineItem-main-header-content'>{props.title || context.slots.title?.()}</div>
                </div>
                <div class='gupoTimeLineItem-main-content'>{context.slots.default?.()}</div>
            </div>
        </div>
    );
};
