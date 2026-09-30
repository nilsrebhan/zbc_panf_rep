sap.ui.define([
	"sap/ui/base/Object",
	"sap/m/MessageView",
	"sap/m/Button",
	"sap/ui/core/Icon",
	"sap/m/MessageItem",
	"sap/m/ResponsivePopover",
	"sap/m/MessageBox",
	"sap/m/MessageToast",
	"sap/ui/core/MessageType",
	"sap/m/Dialog",
	"sap/base/Log",
	"sap/ui/core/message/Message",
	"../js/lodash",
	"sap/m/Bar"
], function (UI5Object, MessageView, Button, Icon, MessageItem, ResponsivePopover, MessageBox, MessageToast,
	MessageType, Dialog, Log, Message, lodash, Bar) {
	"use strict";

	return UI5Object.extend("phs.hcm.zbcpanfrep.js.AAARuntime", {

		constructor: function (oComponent) {
			this._oResourceBundle = oComponent.getModel("i18n").getResourceBundle();
			this._oComponent = oComponent;
			this._oModel = oComponent.getModel();
			this._oRuntimeModel = oComponent.getModel("runtime");

			this.getStartupParameters();
			this.prepareModels();

			this._oModel.attachMetadataLoaded(function (oEvent) {

			}, this);
		},

		prepareModels: function () {
			this.prepareODataModel();
			this.initFilterModel();
		},
		prepareODataModel: function () {
			this._oModel.setHeaders({
				"par": this._oRuntimeModel.getProperty("/startupParameters/par"),
				"debugMode": this._oRuntimeModel.getProperty("/debugMode")
			});
			this._oModel.sDefaultUpdateMethod = sap.ui.model.odata.UpdateMethod.Put;
			this._oModel.setDefaultCountMode('None');
			this._oModel.setSizeLimit(9999);

			this._oModel.attachBatchRequestCompleted(this.fnBatchRequestCompleted.bind(this));

			this._oModel.attachBatchRequestCompleted(function (oEvent) {

				this.checkMessages();

			}, this);
		},
		initFilterModel: function () {
			var oFilterModel = this._oComponent.getModel("filterModel");
			var oInitialState = {
				company : [],
				department : [],
				personnelSubArea : [],
				HcPlanung : "2",
				HcApprovedBudg : "2",
				fromDate : null,
				status : [],
				types : []
			};
			var oData = {
				filters: oInitialState,
				backup: oInitialState
			};
			oFilterModel.setData(oData);
		},
		getStartupParameters: function () {
			try {
				if (!this._oComponent.getComponentData().startupParameters.par) {
					throw new Error();
				} else {

					this._oRuntimeModel.setProperty("/startupParameters", {});

					for (var property in this._oComponent.getComponentData().startupParameters) {
						if (this._oComponent.getComponentData().startupParameters.hasOwnProperty(property)) {
							this._oRuntimeModel.setProperty("/startupParameters/" + property, this._oComponent.getComponentData().startupParameters[
								property][0]);
						}
					}
				}
				(this._oRuntimeModel.getProperty("/startupParameters/debugMode") === "true") ? this._oRuntimeModel.setProperty(
					"/debugMode", true): this._oRuntimeModel.setProperty("/debugMode", false);
				this._oRuntimeModel.setProperty("/featureMode", false);

			} catch (err) {
				/*sap.ui.getCore().getMessageManager().addMessages(new Message({
					message: this.getModel("i18n").getResourceBundle().getText("missingPar"),
					type: "Error"
				}));*/
				this.checkMessages();
			}
		},
		fnBatchRequestCompleted: function (oEvent) {
			try {
				NewRelic.trackODataRequestCompleted(oEvent.getParameter("requests"));
			} catch (err) {}
		},
		unifyMessages: function (oMessageModel) {
			var aMessages = oMessageModel.getData();
			var aCleanedMessages = _.uniqBy(aMessages, "message");
			oMessageModel.setData(aCleanedMessages);
		},
		checkMessages: function () {

			var oMessageManager = sap.ui.getCore().getMessageManager();

			if (oMessageManager.getMessageModel().getData().length > 0) {

				this._oModel.resetChanges();

				this.unifyMessages(sap.ui.getCore().getMessageManager().getMessageModel());

				this._oComponent.getModel("localMessages").setData(sap.ui.getCore().getMessageManager().getMessageModel().getData());

				if (!this.oMessageDialog) {
					var oMessageTemplate = new MessageItem({
						type: "{type}",
						title: "{message}",
						description: "{description}"
					});
					var oBackButton = new Button({
						icon: sap.ui.core.IconPool.getIconURI("nav-back"),
						visible: false,
						press: function (oEvent) {
							this.oMessageView.navigateBack();
							oEvent.getSource().setVisible(false);
						}.bind(this)
					});
					this.oMessageView = new MessageView({
						showDetailsPageHeader: false,
						itemSelect: function () {
							oBackButton.setVisible(true);
						},
						items: {
							path: "/",
							template: oMessageTemplate
						}
					});
					//this.oMessageView.setModel(this.getModel("message"));
					this.oMessageView.setModel(this._oComponent.getModel("localMessages"));
					this.oMessageDialog = new Dialog({
						title: this._oResourceBundle.getText("error"),
						resizable: true,
						content: this.oMessageView,
						state: "Error",
						beginButton: new Button({
							press: function (oEvent) {
								sap.ui.getCore().getMessageManager().removeAllMessages();
								this.getParent().close();
							},
							text: this._oResourceBundle.getText("close")
						}),
						customHeader: new Bar({
							contentMiddle: [
								new Text({
									text: "Error"
								})
							],
							contentLeft: [oBackButton]
						}),
						contentHeight: "300px",
						contentWidth: "500px",
						verticalScrolling: false
					});
				}
				if (!this.oMessageDialog.isOpen()) {
					this.oMessageDialog.open();
				}
			}

		}
	});
});