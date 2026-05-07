# 问卷中台移动端

## 参数

### 举例

[各服务地址](https://thoughts.aliyun.com/workspaces/622863579d5184001a9b2894/docs/622f0d820f1dae0001f82fcb)

https://demo.group-ds.com/bmo-questionnaire-mobile/#/submit?code=xxx

页面：/submit

| 参数                | 说明                                                  | 类型   | 是否必传 | 默认值   |
| ------------------- | ----------------------------------------------------- | ------ | -------- | -------- |
| `code`              | 问卷 code                                             | String | 是       |          |
| `showDelay`         | 提交后是否展示“计算中” （当问卷结果回调慢的时候使用） | Number | 否       | 5000     |
| `showResult`        | 提交后是否跳转详情页                                  | String | 否       |          |
| `showResultSuccess` | 提交后是否跳转成功页                                  | String | 否       |          |
| `resultSuccessDes`  | 跳转成功页的提示                                      | String | 否       |          |
| `noHeader`          | 是否隐藏问卷标题                                      | String | 否       | 开始答题 |
| `startButtonText`   | 问卷提交按钮文字                                      | String | 否       |          |
| `isViewer`          | 是否进入问卷预览模式，必须传 'sWL6E49PaNLeAq'         | String | 否       |          |
| `goback`            | 提交后跳转回调 url（非 iframe 环境下生效）            | String | 否       |          |
| `result_id`         | 问卷结果 id，将进入查看结果模式                       | String | 否       |          |
| `last_result_id`    | 问卷结果 id，将进入再次填写模式                       | String | 否       |          |

## 事件

| 事件名         | 说明                                                             | 参数     |
| -------------- | ---------------------------------------------------------------- | -------- |
| `beforeSubmit` | 提交之前 （iframe 通过 window.addEventListener('message') 监听） | 自行打印 |
| `submit`       | 提交成功 （iframe 通过 window.addEventListener('message') 监听） | 自行打印 |
