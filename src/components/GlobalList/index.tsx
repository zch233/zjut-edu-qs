import { defineComponent, reactive, ref } from 'vue';
import { GupoEmpty, GupoList, GupoPullRefresh } from '@src/components/UI';

export default defineComponent({
    name: 'GlobalList',
    props: {
        request: {
            type: Function,
            required: true,
        },
        itemKey: String,
        emptyDescription: String,
        list: Object as PropType<VueNode>,
        header: Object as PropType<VueNode>,
        listItem: Function as PropType<(item: any) => any | VueNode>,
        requestParams: Object,
        paginateFieldsName: {
            type: Object,
            default: () => ({
                page: 'page',
                size: 'count',
            }),
        },
    },
    expose: ['init'],
    emits: ['list', 'refresh'],
    setup(props, context) {
        const list = ref<any[]>([]);
        const status = reactive({
            empty: false,
            loading: false,
            finished: false,
            refreshing: false,
        });
        const paginate = reactive({
            page: 1,
            size: 15,
            total: 0,
        });
        const getList = async () => {
            const { data } = await props.request({
                [props.paginateFieldsName.page]: paginate.page,
                [props.paginateFieldsName.size]: paginate.size,
                ...props.requestParams,
            });
            if (data.list) {
                status.empty = data.list.length === 0 && paginate.page === 1;
                list.value = [...list.value, ...data.list].reduce((a, b) => {
                    if (props.itemKey) {
                        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                        // @ts-ignore
                        const repeatItem = a.find(v => v[props.itemKey] === b[props.itemKey]);
                        if (repeatItem) {
                            repeatItem.list = (repeatItem.list || [{ ...repeatItem }]).concat(b);
                            return a;
                        }
                    }
                    return a.concat(b);
                }, []);
                paginate.total = data.total;
            } else {
                list.value = data;
                status.empty = data.length === 0;
                status.finished = true;
            }
        };
        const init = async () => {
            list.value = [];
            paginate.page = 1;
            status.empty = false;
            status.finished = false;
            status.loading = true;
            await handleLoad();
        };
        const handleLoad = async () => {
            status.loading = true;
            await getList();
            status.loading = false;
            if (paginate.page >= Math.ceil(paginate.total / paginate.size)) {
                status.finished = true;
            } else {
                status.finished = false;
                paginate.page += 1;
            }
            context.emit('list', list.value);
        };
        const handleFresh = () => {
            status.refreshing = true;
            context.emit('refresh');
            init().finally(() => (status.refreshing = false));
        };
        const List = () => (
            <GupoPullRefresh class={'globalList'} modelValue={status.refreshing} onUpdate:modelValue={e => (status.refreshing = e)} onRefresh={handleFresh}>
                {status.empty ? (
                    <GupoEmpty description={props.emptyDescription || '暂无数据'} class={'globalList-empty'} />
                ) : (
                    <GupoList
                        finished={status.finished}
                        finishedText={status.finished && paginate.page === 1 ? '' : '没有更多了'}
                        loading={status.loading}
                        onUpdate:loading={e => (status.loading = e)}
                        onLoad={handleLoad}
                    >
                        {props.header || (context.slots.header && <div class={'globalList-header'}>{props.header || context.slots.header?.()}</div>)}
                        {props.list || context.slots.list?.() || (
                            <div class={'globalList-main'}>
                                {list.value.map((item, index) => (
                                    <div key={props.itemKey ? item[props.itemKey] : index} class={'globalList-main-item'}>
                                        {props.listItem?.({ item, ...paginate }) || context.slots.listItem?.({ item, total: paginate.total })}
                                    </div>
                                ))}
                            </div>
                        )}
                    </GupoList>
                )}
            </GupoPullRefresh>
        );
        return {
            List,
            init,
        };
    },
    render() {
        return this.List();
    },
});
