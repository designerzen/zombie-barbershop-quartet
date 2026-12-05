package 
{
	import flash.display.Sprite;
	import flash.events.Event;
	import Zombies;
	import view.LoaderView;
	
	public class Main extends Zombies 
	{
		
		private var loader:LoaderView;
		
		public function Main():void 
		{
			
			if (stage) init();
			else addEventListener(Event.ADDED_TO_STAGE, init);
			
			super();
			
		}
		
		private function init(e:Event = null):void 
		{
			removeEventListener(Event.ADDED_TO_STAGE, init);
			// entry point
			
			loader = new LoaderView();
			addChild( loader );
			
			
			super.start();
			//loader.dispose();
			//loader = null;
			//removeChild( loader );
		}
		
	}
	
}