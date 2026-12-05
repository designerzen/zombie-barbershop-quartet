package model 
{
	public class Player
	{
		private var scoreMultiplier:Number = 1;
		private var name:String = '';
		private var runningTotal:Number = 0;		
		
		public function Player( userName:String='DEFAULT', easySetting:Number=1 ) 
		{
			name = userName;
		}

		public function set score( s:Number ):Number 
		{
			runningTotal = s;
		}
		public function get score():Number 
		{
			return runningTotal;
		}
		
		public function get advantage( ):Number
		{
			return scoreMultiplier;
		}
		
		
	}

}